import { AmplifyApiRestResourceStackTemplate } from '@aws-amplify/cli-extensibility-helper';

export function override(resources: AmplifyApiRestResourceStackTemplate) {
  Object.keys(resources.restApi.body.paths).forEach(path => {
    if (resources.restApi.body.paths[path].options) {
      // Set CORS for all OPTIONS methods
      resources.restApi.body.paths[path].options['x-amazon-apigateway-integration'].responses.default.responseParameters['method.response.header.Access-Control-Allow-Origin'] = "'https://www.clig.ai'";
    }

    // Adjust settings for specific paths
    if (path === '/api/retrieve-cover-letter' || path === '/api/generate-cover-letter') {
      const methodAny = resources.restApi.body.paths[path]["x-amazon-apigateway-any-method"];

      // Setting response parameters for 200, 404, and 500 status codes
      methodAny['x-amazon-apigateway-integration'].responses = {
        "default": {
          statusCode: "200",
          responseParameters: {
            "method.response.header.Access-Control-Allow-Origin": "'https://www.clig.ai'",
            "method.response.header.Access-Control-Allow-Headers": "'Content-Type,Authorization'",
            "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,GET,POST'"
          }
        },
        "404": {
          statusCode: "404",
          responseParameters: {
            "method.response.header.Access-Control-Allow-Origin": "'https://www.clig.ai'",
            "method.response.header.Access-Control-Allow-Headers": "'Authorization'",
            "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,GET'"
          },
          responseTemplates: {
            "application/json": "{\"message\":\"Cover letter not found.\"}"
          }
        },
        "500": {
          statusCode: "500",
          responseParameters: {
            "method.response.header.Access-Control-Allow-Origin": "'https://www.clig.ai'",
            "method.response.header.Access-Control-Allow-Headers": "'Authorization'",
            "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,GET'"
          },
          responseTemplates: {
            "application/json": "{\"error\":\"Failed to process your request.\"}"
          }
        }
      };
    }
  });
}
