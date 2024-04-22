import { AmplifyApiRestResourceStackTemplate } from '@aws-amplify/cli-extensibility-helper';

export function override(resources: AmplifyApiRestResourceStackTemplate) {
  Object.keys(resources.restApi.body.paths).forEach(path => {
    if (resources.restApi.body.paths[path].options) {
      // Set CORS for all OPTIONS methods
      resources.restApi.body.paths[path].options['x-amazon-apigateway-integration'].responses.default.responseParameters['method.response.header.Access-Control-Allow-Origin'] = "'https://www.clig.ai'";
    }

    // Specific settings for /api/retrieve-cover-letter
    if (path === '/api/retrieve-cover-letter') {
      const method = resources.restApi.body.paths[path]["x-amazon-apigateway-get-method"];

      method['x-amazon-apigateway-integration'].responses = {
        "404": {
          statusCode: "404",
          responseParameters: {
            "method.response.header.Access-Control-Allow-Origin": "'https://www.clig.ai'",
            "method.response.header.Access-Control-Allow-Headers": "'Authorization'",
            "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,GET'",
            "method.response.header.Access-Control-Allow-Credentials": "'true'"
          },
          responseTemplates: {
            "application/json": "{\"message\":\"Cover letter not found.\"}"
          }
        },
        "200": {
          statusCode: "200",
          responseParameters: {
            "method.response.header.Access-Control-Allow-Origin": "'https://www.clig.ai'",
            "method.response.header.Access-Control-Allow-Headers": "'Authorization'",
            "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,GET'",
            "method.response.header.Access-Control-Allow-Credentials": "'true'"
          }
        },
        "500": {
          statusCode: "500",
          responseParameters: {
            "method.response.header.Access-Control-Allow-Origin": "'https://www.clig.ai'",
            "method.response.header.Access-Control-Allow-Headers": "'Authorization'",
            "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,GET'",
            "method.response.header.Access-Control-Allow-Credentials": "'true'"
          },
          responseTemplates: {
            "application/json": "{\"message\":\"Failed to retrieve cover letter.\"}"
          }
        }
      };
    }

    // Specific settings for /api/generate-cover-letter
    if (path === '/api/generate-cover-letter') {
      const method = resources.restApi.body.paths[path]["x-amazon-apigateway-post-method"];

      method['x-amazon-apigateway-integration'].responses = {
        "202": {
          statusCode: "202",
          responseParameters: {
            "method.response.header.Access-Control-Allow-Origin": "'https://www.clig.ai'",
            "method.response.header.Access-Control-Allow-Headers": "'Content-Type,Authorization'",
            "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,POST'",
            "method.response.header.Access-Control-Allow-Credentials": "'true'"
          },
          responseTemplates: {
            "application/json": "{\"message\":\"Cover letter generation initiated.\"}"
          }
        },
        "500": {
          statusCode: "500",
          responseParameters: {
            "method.response.header.Access-Control-Allow-Origin": "'https://www.clig.ai'",
            "method.response.header.Access-Control-Allow-Headers": "'Content-Type,Authorization'",
            "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,POST'",
            "method.response.header.Access-Control-Allow-Credentials": "'true'"
          },
          responseTemplates: {
            "application/json": "{\"error\":\"Failed to initiate cover letter generation.\"}"
          }
        }
      };
    }
  });
}
