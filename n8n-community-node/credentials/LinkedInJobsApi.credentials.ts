import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

const RAPIDAPI_HOST = 'linkedin-jobs-scraper-4-ats-ghost-job-verifier-api.p.rapidapi.com';

export class LinkedInJobsApi implements ICredentialType {
	name = 'linkedInJobsApi';

	displayName = 'LinkedIn Jobs & ATS Verifier (AdPulse) API';

	icon: Icon = { light: 'file:linkedinjobs.svg', dark: 'file:linkedinjobs.dark.svg' };

	documentationUrl = 'https://rapidapi.com/HYunLe/api/linkedin-jobs-scraper-4-ats-ghost-job-verifier-api';

	properties: INodeProperties[] = [
		{
			displayName: 'RapidAPI Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Your RapidAPI key subscribed to LinkedIn Jobs & ATS Verifier (AdPulse). The free plan includes monthly trial calls.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-rapidapi-key': '={{$credentials.apiKey}}',
				'x-rapidapi-host': RAPIDAPI_HOST,
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: `https://${RAPIDAPI_HOST}`,
			url: '/jobs',
			method: 'GET',
			qs: {
				keywords: 'engineer',
				maxItems: 1,
				fetchDetails: false,
				verifyAts: false,
			},
		},
	};
}
