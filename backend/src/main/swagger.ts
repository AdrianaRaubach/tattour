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
      AddressInput: {
        type: "object",
        required: ["zipCode", "state", "city", "neighborhood", "street", "number"],
        properties: {
          zipCode: { type: "string", example: "90020090" },
          state: { type: "string", example: "RS"},
          city: { type: "string", example: "Rio Grande" },
          neighborhood: { type: "string", example: "Centro" },
          street: { type: "string", example: "General Neto" },
          number: { type: "string", example: "45" },
          complement: { type: "string", example: "Sala 1" }
        }
      },
      TattooArtistResponse: {
        type: "object",
        properties: {
          id: { type: "string" },
          userId: { type: "string" },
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
    },
    "/tattoo-artist/register": {
      post: {
        tags: ["TattooArtists"],
        summary: "Cadastrar novo tatuador",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "cpf", "password", "address"],
                properties: {
                  name: { type: "string", example: "Adriana Raubach" },
                  email: { type: "string", format: "email", example: "adriana@gmail.com" },
                  cpf: { type: "string", example: "12345678900" },
                  password: { type: "string", minLength: 6, example: "senha_forte_123@" },
                  address: { $ref: "#/components/schemas/AddressInput" }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Tatuador criado com sucesso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistResponse" } } }
          },
          "400": {
            description: "Dados inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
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
