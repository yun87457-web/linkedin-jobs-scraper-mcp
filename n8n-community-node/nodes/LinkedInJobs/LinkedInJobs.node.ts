import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const RAPIDAPI_HOST = 'linkedin-jobs-scraper-4-ats-ghost-job-verifier-api.p.rapidapi.com';
const BASE_URL = `https://${RAPIDAPI_HOST}`;

function parseList(value: unknown): string[] {
	if (typeof value !== 'string') return [];
	return value
		.split(',')
		.map((item) => item.trim())
		.filter((item) => item.length > 0);
}

function formatErrorMessage(error: unknown): string {
	const err = error as { httpCode?: number | string; message?: string };
	const code = Number(err?.httpCode);
	if (code === 401 || code === 403) {
		return 'Authentication failed. Check your RapidAPI key and active subscription to LinkedIn Jobs & ATS Verifier (AdPulse).';
	}
	if (code === 429) {
		return 'Rate limit or monthly quota reached on RapidAPI. Wait briefly or upgrade your plan.';
	}
	return err?.message || 'LinkedIn Jobs & ATS Verifier (AdPulse) request failed';
}

export class LinkedInJobs implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'LinkedIn Jobs & ATS Verifier (AdPulse)',
		name: 'linkedInJobs',
		icon: { light: 'file:linkedinjobs.svg', dark: 'file:linkedinjobs.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description:
			'Search public LinkedIn jobs, verify ghost jobs against 4 ATS boards, and screen hiring signals',
		defaults: {
			name: 'LinkedIn Jobs & ATS Verifier (AdPulse)',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'linkedInJobsApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Job Details',
						value: 'job',
						action: 'Get job details by id',
						description: 'Fetch full details for a single LinkedIn job ID',
					},
					{
						name: 'Screen Hiring Signals',
						value: 'screen',
						action: 'Screen hiring signals',
						description: 'Summarize active LinkedIn hiring volume by company',
					},
					{
						name: 'Search Jobs',
						value: 'jobs',
						action: 'Search linked in jobs',
						description: 'Search LinkedIn jobs with optional ATS verification and salary filters',
					},
					{
						name: 'Verify Jobs on ATS',
						value: 'verify',
						action: 'Verify jobs on ats boards',
						description: 'Cross-check LinkedIn job IDs against live ATS boards',
					},
				],
				default: 'jobs',
			},
			{
				displayName: 'Job ID',
				name: 'jobId',
				type: 'string',
				default: '',
				required: true,
				description: 'Numeric LinkedIn job ID to fetch',
				displayOptions: { show: { operation: ['job'] } },
			},
			{
				displayName: 'Job IDs',
				name: 'jobIds',
				type: 'string',
				default: '',
				required: true,
				description: 'Comma-separated LinkedIn job IDs to verify against ATS boards',
				displayOptions: { show: { operation: ['verify'] } },
			},
			{
				displayName: 'Keywords',
				name: 'keywords',
				type: 'string',
				default: 'software engineer',
				required: true,
				description: 'Job title or keyword query',
				displayOptions: { show: { operation: ['jobs', 'screen'] } },
			},
			{
				displayName: 'Additional Fields',
				name: 'jobsOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['jobs'] } },
				options: [
					{
						displayName: 'ATS Filter',
						name: 'atsFilter',
						type: 'options',
						options: [
							{ name: 'All', value: 'all' },
							{ name: 'Exclude Likely Ghost', value: 'exclude_likely_ghost' },
							{ name: 'Non ATS Only', value: 'non_ats_only' },
							{ name: 'Verified Live Only', value: 'verified_live_only' },
						],
						default: 'all',
						description: 'Filter results by ATS verification status',
					},
					{
						displayName: 'Companies',
						name: 'companies',
						type: 'string',
						default: '',
						description: 'Comma-separated company names to filter by',
					},
					{
						displayName: 'Date Posted',
						name: 'datePosted',
						type: 'options',
						options: [
							{ name: 'Any', value: 'any' },
							{ name: 'Past 24 Hours', value: 'past-24h' },
							{ name: 'Past Hour', value: 'past-hour' },
							{ name: 'Past Month', value: 'past-month' },
							{ name: 'Past Week', value: 'past-week' },
						],
						default: 'past-week',
						description: 'Recency window for job postings',
					},
					{
						displayName: 'Fetch Details',
						name: 'fetchDetails',
						type: 'boolean',
						default: true,
						description: 'Whether to fetch full job posting details',
					},
					{
						displayName: 'Location',
						name: 'location',
						type: 'string',
						default: 'United States',
						description: 'Geographic location filter',
					},
					{
						displayName: 'Max Items',
						name: 'maxItems',
						type: 'number',
						default: 10,
						typeOptions: { minValue: 1, maxValue: 100 },
						description: 'Maximum number of jobs to return',
					},
					{
						displayName: 'Min Salary USD',
						name: 'minSalaryUsd',
						type: 'number',
						default: 0,
						description: 'Minimum annual salary filter in USD',
					},
					{
						displayName: 'Remove Agency',
						name: 'removeAgency',
						type: 'boolean',
						default: false,
						description: 'Whether to exclude staffing and recruiting agencies',
					},
					{
						displayName: 'Verify ATS',
						name: 'verifyAts',
						type: 'boolean',
						default: true,
						description: 'Whether to cross-verify postings against 4 ATS platforms',
					},
					{
						displayName: 'YC Only',
						name: 'ycOnly',
						type: 'boolean',
						default: false,
						description: 'Whether to return only Y Combinator backed companies',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'screenOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['screen'] } },
				options: [
					{
						displayName: 'Companies',
						name: 'companies',
						type: 'string',
						default: '',
						description: 'Comma-separated company names to filter by',
					},
					{
						displayName: 'Location',
						name: 'location',
						type: 'string',
						default: 'United States',
						description: 'Geographic location filter',
					},
					{
						displayName: 'Max Items',
						name: 'maxItems',
						type: 'number',
						default: 20,
						typeOptions: { minValue: 1, maxValue: 100 },
						description: 'Maximum number of jobs to scan for hiring signals',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'verifyOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['verify'] } },
				options: [
					{
						displayName: 'Compact',
						name: 'compact',
						type: 'boolean',
						default: true,
						description: 'Whether to return compact job verification objects',
					},
					{
						displayName: 'Include Description',
						name: 'includeDescription',
						type: 'boolean',
						default: false,
						description: 'Whether to include the full job description text',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;
				let options: IHttpRequestOptions;

				switch (operation) {
					case 'jobs': {
						const opts = this.getNodeParameter('jobsOptions', i, {}) as IDataObject;
						const body: IDataObject = {
							keywords: (this.getNodeParameter('keywords', i) as string).trim(),
							maxItems: Number(opts.maxItems ?? 10),
							datePosted: String(opts.datePosted ?? 'past-week'),
							fetchDetails: opts.fetchDetails ?? true,
							verifyAts: opts.verifyAts ?? true,
							atsFilter: String(opts.atsFilter ?? 'all'),
							removeAgency: opts.removeAgency ?? false,
							ycOnly: opts.ycOnly ?? false,
						};
						if (typeof opts.location === 'string' && opts.location.trim()) body.location = opts.location.trim();
						const companies = parseList(opts.companies);
						if (companies.length > 0) body.companies = companies;
						if (Number(opts.minSalaryUsd ?? 0) > 0) body.minSalaryUsd = Number(opts.minSalaryUsd);
						options = { method: 'POST', url: `${BASE_URL}/jobs`, body, headers: { 'x-rapidapi-host': RAPIDAPI_HOST, 'Content-Type': 'application/json' }, json: true };
						break;
					}
					case 'job': {
						const id = (this.getNodeParameter('jobId', i) as string).trim();
						options = { method: 'GET', url: `${BASE_URL}/job`, qs: { id, compact: true }, headers: { 'x-rapidapi-host': RAPIDAPI_HOST }, json: true };
						break;
					}
					case 'verify': {
						const opts = this.getNodeParameter('verifyOptions', i, {}) as IDataObject;
						const body: IDataObject = {
							jobIds: parseList(this.getNodeParameter('jobIds', i) as string),
							compact: opts.compact ?? true,
							includeDescription: opts.includeDescription ?? false,
						};
						options = { method: 'POST', url: `${BASE_URL}/verify`, body, headers: { 'x-rapidapi-host': RAPIDAPI_HOST, 'Content-Type': 'application/json' }, json: true };
						break;
					}
					case 'screen': {
						const opts = this.getNodeParameter('screenOptions', i, {}) as IDataObject;
						const body: IDataObject = {
							keywords: (this.getNodeParameter('keywords', i) as string).trim(),
							maxItems: Number(opts.maxItems ?? 20),
						};
						if (typeof opts.location === 'string' && opts.location.trim()) body.location = opts.location.trim();
						const companies = parseList(opts.companies);
						if (companies.length > 0) body.companies = companies;
						options = { method: 'POST', url: `${BASE_URL}/screen`, body, headers: { 'x-rapidapi-host': RAPIDAPI_HOST, 'Content-Type': 'application/json' }, json: true };
						break;
					}
					default:
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
				}

				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'linkedInJobsApi',
					options,
				)) as IDataObject | IDataObject[];

				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(response),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: formatErrorMessage(error) }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeOperationError(this.getNode(), formatErrorMessage(error), { itemIndex: i });
			}
		}

		return [returnData];
	}
}
