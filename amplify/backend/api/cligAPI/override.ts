import { AmplifyApiRestResourceStackTemplate } from '@aws-amplify/cli-extensibility-helper';

export function override(resources: AmplifyApiRestResourceStackTemplate) {
  // Loop through each path in your API Gateway
  Object.keys(resources.restApi.body.paths).forEach(path => {
    // Check if 'options' method exists which is used for CORS
    if (resources.restApi.body.paths[path].options) {
      // Override the Access-Control-Allow-Origin header for the OPTIONS method
      resources.restApi.body.paths[path].options['x-amazon-apigateway-integration'].responses.default.responseParameters['method.response.header.Access-Control-Allow-Origin'] = "'https://www.clig.ai'";
    }
  });
}
