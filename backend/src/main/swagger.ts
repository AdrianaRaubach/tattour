import { nullable } from "zod";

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
      LoginResponse: {
        type: "object",
        properties: {
          token: { type: "string" },
          user: {
            type: "object",
            properties: {
              id: { type: "string" },
              email: { type: "string" },
            }
          }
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
          cpf: { type: "string" },
          address: { $ref: "#/components/schemas/AddressInput"},
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      RegisterTattooArtistResponse: {
        type: "object",
        properties: {
          id: { type: "string" },
          userId: { type: "string" },
          name: { type: "string" },
          cpf: { type: "string" },
          email: { type: "string" },
          address: { $ref: "#/components/schemas/AddressInput" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      TattooStudioResponse: {
        type: "object",
        properties: {
          id: { type: "string" },
          userId: { type: "string" },
          tattooStudioName: { type: "string" },
          cnpj: { type: "string" },
          description: {type: "string"},
          address: { $ref: "#/components/schemas/AddressInput" },
          additionalInformation: {
            type: "array",
            properties: {
              id: { type: "string" },
              kind: { type: "string", enum: ["STANDARD_FACILITIES", "AMENITIES", "ACESSIBILITY"]},
              description: { type: "string"},
              createdAt: { type: "string", format: "date-time" },
              updatedAt: { type: "string", format: "date-time" }
            }
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      RegisterTattooStudioResponse: {
        type: "object",
        properties: {
          id: { type: "string" },
          userId: { type: "string" },
          tattooStudioName: { type: "string" },
          cnpj: { type: "string" },
          email: { type: "string" },
          address: { $ref: "#/components/schemas/AddressInput" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      VacancyResponse: {
        type: "object",
        properties: {
          id: { type: "string" },
          date: { type: "string", format: "date" },
          startTime: { type: "string", exemple: "09:00" },
          endTime: { type: "string", exemple: "18:00" },
          percentageValue: { type: "number", nullable: true },
          dailyRate: { type: "number", nullable: true },
          tattooStudioId: { type: "string" },
          infrastructureIds: { type: "array", items: { type: "string" } },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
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
    "/login": {
      post: {
        tags: ["Login"],
        summary: "Login",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email","password"],
                properties: {
                  email: { type: "string", format: "email", example: "adriana@gmail.com" },
                  password: { type: "string", minLength: 6, example: "senha_forte_123@" },
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Usuário autenticado com sucesso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/LoginResponse" } } }
          },
          "400": {
            description: "E-mail ou senha inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
        }
      }
    },
    "/tattoo-artist/register": {
      post: {
        tags: ["TattooArtist"],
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
            content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterTattooArtistResponse" } } }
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
    },
    "/tattoo-artist/list": {
      get: {
        tags: ["TattooArtist"],
        summary: "Listar tatuadores",
        security: [],
        responses: {
          "200": {
            description: "Lista de tatuadores cadastrados",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/TattooArtistResponse" } } } }
          },
        }
      }
    },
    "/tattoo-artist/{id}": {
      get: {
        tags: ["TattooArtist"],
        summary: "Buscar dados de tatuador",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string"} }
        ],
        responses: {
          "200": {
            description: "Tatuador encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistResponse" } } }
          },
          "404": {
            description: "Tatuador não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      },
      put: {
        tags: ["TattooArtist"],
        summary: "Editar tatuador",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "cpf", "address"],
                properties: {
                  name: { type: "string", example: "Adriana" },
                  cpf: { type: "string", example: "12345678900" },
                  address: { $ref: "#/components/schemas/AddressInput" }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Tatuador editado com sucesso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistResponse" } } }
          },
          "400": {
            description: "Dados inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "404": {
            description: "Tatuador não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "409": {
            description: "CPF já pertence a outro tatuador",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      },
      delete: {
        tags: ["TattooArtist"],
        summary: "Excluir tatuador",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "204": {
            description: "Tatuador excluído com sucesso",
          },
          "404": {
            description: "Tatuador não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
        }
      }
    },
    "/tattoo-studio/register": {
      post: {
        tags: ["TattooStudio"],
        summary: "Cadastrar novo estúdio",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["tattooStudioName", "email", "cnpj", "password", "address"],
                properties: {
                  tattooStudioName: { type: "string", example: "Atemporal" },
                  email: { type: "string", format: "email", example: "atemporal@gmail.com" },
                  cnpj: { type: "string", example: "12345678900" },
                  password: { type: "string", minLength: 6, example: "senha_forte_123@" },
                  address: { $ref: "#/components/schemas/AddressInput" }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Estúdio criado com sucesso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterTattooStudioResponse" } } }
          },
          "400": {
            description: "Dados inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "409": {
            description: "E-mail ou CPF/CNPJ já está em uso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      }
    },
    "/tattoo-studio/list": {
      get: {
        tags: ["TattooStudio"],
        summary: "Listar estúdios",
        security: [],
        responses: {
          "200": {
            description: "Lista de estúdios cadastrados",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/TattooStudioResponse" } } } }
          },
        }
      }
    },
    "/tattoo-studio/{id}": {
      get: {
        tags: ["TattooStudio"],
        summary: "Buscar dados de estúdio",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": {
            description: "Estúdio encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TattooStudioResponse" } } }
          },
          "404": {
            description: "Estúdio não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      },
      put: {
        tags: ["TattooStudio"],
        summary: "Editar estúdio",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["tattooStudioName", "cnpj", "address"],
                properties: {
                  tattooStudioName: { type: "string", example: "Atemporal" },
                  cnpj: { type: "string", example: "12345678900" },
                  address: { $ref: "#/components/schemas/AddressInput" }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Estúdio editado com sucesso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TattooStudioResponse" } } }
          },
          "400": {
            description: "Dados inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "404": {
            description: "Estúdio não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "409": {
            description: "CNPJ já pertence a outro estúdio",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      },
      delete: {
        tags: ["TattooStudio"],
        summary: "Excluir estúdio",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "204": {
            description: "Estúdio excluído com sucesso",
          },
          "404": {
            description: "Estúdio não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
        }
      }
    },
    "/tattoo-studio/additional-information/{id}": {
      put: {
        tags: ["TattooStudio"],
        summary: "Editar informações adicionais estúdio",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["description", "additionalInformation"],
                properties: {
                  description: { type: "string", example: "Descrição do estúdio" },
                  additionalInformation: { 
                    type: "array",
                    items: {
                      required: ["kind", "description"],
                      properties: {
                        kind: { type: "string", enum: ["STANDARD_FACILITIES", "AMENITIES", "ACESSIBILITY"] },
                        description: { type: "string", exemple: "Luminária"}
                      }
                    }
                  },
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Informações atualizadas com sucesso",
          },
          "400": {
            description: "Dados inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "404": {
            description: "Estúdio não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      }
    },
    "/users/{userId}/tattoo-artist": {
      put: {
        tags: ["TattooArtist"],
        summary: "Adiciona perfil de tatuador a um usuário existente",
        security: [],
        parameters: [
          { name: "userId", in: "path", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "cpf", "address"],
                properties: {
                  name: { type: "string", example: "Atemporal" },
                  cpf: { type: "string", example: "12345678900" },
                  address: { $ref: "#/components/schemas/AddressInput" }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Perfil de tatuador adicionado com sucesso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistResponse" } } }
          },
          "400": {
            description: "Dados inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "404": {
            description: "Usuário não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "409": {
            description: "CPF já está em uso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      }
    },
    "/users/{userId}/tattoo-studio": {
      put: {
        tags: ["TattooStudio"],
        summary: "Adicionar perfil de estúdio a usuário existente",
        security: [],
        parameters: [
          { name: "userId", in: "path", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["tattooStudioName", "cnpj", "address"],
                properties: {
                  tattooStudioName: { type: "string", example: "Atemporal" },
                  cnpj: { type: "string", example: "12345678900" },
                  address: { $ref: "#/components/schemas/AddressInput" }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Perfil de estúdio adicionado com sucesso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TattooStudioResponse" } } }
          },
          "400": {
            description: "Dados inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "404": {
            description: "Usuário não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "409": {
            description: "CNPJ já está em uso",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      }
    },
    "/tattoo-studio/{id}/create-vacancies": {
      post: {
        tags: ["Vacancies"],
        summary: "Criar vagas em lote",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["dateMode", "startTime", "endTime", "quantityPerDate", "infrastructureIds"],
                description: "Se dateMode for ALL_DAYS ou BUSSINES_DAYS, informe startDate/endDate. Se for SPECIFIC_DATES, informe dates (array). Inform percentageValue e/ou dailyRate (pelo menos um).",
                properties: {
                  dateMode: { type: "string", enum: ["ALL_DAYS", "BUSINESS_DAYS", "SPECIFIC_DATES"] },
                  startDate: { type: "string", format: "date", example: "2026-10-01" },
                  endDate: { type: "string", format: "date", example: "2026-10-01" },
                  dates: { type: "array", items: { type: "string", format: "date", example: "2026-10-01" } },
                  startTime: { type: "string", example: "09:00" },
                  endTime: { type: "string", example: "18:00" },
                  quantityPerDate: { type: "number",  example: 3 },
                  percentageValue: { type: "number", nullable: true, example: 15 },
                  dailyRate: { type: "number", nullable: true, example: 150 },
                  infrastructureIds: { type: "array", items: { type: "string"} },
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Vagas criadas com sucesso",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/VacancyResponse" } } } }
          },
          "400": {
            description: "Dados inválidos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          },
          "404": {
            description: "Estúdio não encontrado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
          }
        }
      }
    },
  }
};
