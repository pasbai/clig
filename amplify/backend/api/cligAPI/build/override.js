"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.override = void 0;
function override(resources) {
    Object.keys(resources.restApi.body.paths).forEach(path => {
        // Ensure OPTIONS method CORS setup is only applied if options method exists
        if (resources.restApi.body.paths[path].options) {
            resources.restApi.body.paths[path].options['x-amazon-apigateway-integration'].responses.default.responseParameters['method.response.header.Access-Control-Allow-Origin'] = "'https://www.clig.ai'";
        }
        // Configure specific methods if they exist
        ['get', 'post'].forEach(method => {
            if (resources.restApi.body.paths[path][method]) {
                const methodConfig = resources.restApi.body.paths[path][method];
                // Apply authorizer
                methodConfig.security = [{ CognitoUserPool: [] }];
                // Define method response settings based on method type
                let statusCodeSettings = {};
                if (method === 'get') {
                    statusCodeSettings = {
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
                else if (method === 'post') {
                    statusCodeSettings = {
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
                // Apply status code settings to the method
                methodConfig['x-amazon-apigateway-integration'].responses = statusCodeSettings;
            }
        });
    });
}
exports.override = override;
