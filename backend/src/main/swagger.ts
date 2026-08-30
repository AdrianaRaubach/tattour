export const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "API",
    version: "1.0.0",
    description: ""
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      UserResponse: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          cpf: { type: "string" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      Error: {
        type: "object",
        properties: {
          message: { type: "string" }
        }
      }
    }
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Verifica se a API está no ar",
        security: [],
        responses: {
          "200": {
            description: "API funcionando",
            content: {
              "application/json": {
                schema: { type: "object", properties: { status: { type: "string" } } }
              }
            }
          }
        }
      }
    },
    "/users": {
      post: {
        tags: ["Users"],
        summary: "Cadastrar novo usuário",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "cpf", "password"],
                properties: {
                  name: { type: "string", example: "Adriana Raubach" },
                  email: { type: "string", format: "email", example: "adriana@gmail.com" },
                  cpf: { type: "string", example: "12345678900" },
                  password: { type: "string", minLength: 6, example: "senha_forte_123@" }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Usuário criado com sucesso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/UserResponse" } } }
          },
          "409": {
            description: "E-mail ou CPF já está em uso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      }
    }
  }
};
