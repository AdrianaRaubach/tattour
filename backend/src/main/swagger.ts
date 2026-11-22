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
              kind: { type: "string", enum: ["STANDARD_FACILITIES", "AMENITIES", "ACCESSIBILITY"]},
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
      OpeningHour: {
        type: "object",
        description: "weekday: 0 = domingo ... 6 = sábado. Dia sem registro = estúdio fechado.",
        properties: {
          weekday: { type: "integer", example: 1 },
          openTime: { type: "string", example: "09:00" },
          closeTime: { type: "string", example: "22:00" },
          dailyRate: { type: "number", nullable: true, example: 200 },
          percentageValue: { type: "number", nullable: true, example: 15 }
        }
      },
      DayAvailability: {
        type: "object",
        properties: {
          date: { type: "string", format: "date", example: "2026-10-26" },
          open: { type: "boolean" },
          openTime: { type: "string", nullable: true, example: "09:00" },
          closeTime: { type: "string", nullable: true, example: "22:00" },
          dailyRate: { type: "number", nullable: true },
          percentageValue: { type: "number", nullable: true },
          remaining: { type: "integer", description: "Lugares livres no dia" }
        }
      },
      StudioSearchResult: {
        type: "object",
        properties: {
          id: { type: "string" },
          tattooStudioName: { type: "string" },
          description: { type: "string" },
          capacity: { type: "integer" },
          latitude: { type: "number", nullable: true },
          longitude: { type: "number", nullable: true },
          address: { type: "object" },
          minDailyRate: { type: "number", nullable: true },
          minPercentageValue: { type: "number", nullable: true },
          coverPhotoUrl: { type: "string", nullable: true, example: "/photos/3f2c..." },
          favorited: { type: "boolean", description: "Se o tatuador logado favoritou o estúdio" },
          rating: {
            type: "object",
            description: "Avaliações que os tatuadores fizeram do estúdio",
            properties: { average: { type: "number", nullable: true, example: 4.5 }, total: { type: "integer", example: 12 } }
          }
        }
      },
      StudioEnvironment: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", example: "Sala de espera" },
          photos: {
            type: "array",
            items: { type: "object", properties: { id: { type: "string" }, url: { type: "string", example: "/photos/3f2c..." } } }
          }
        }
      },
      TattooArtistProfile: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          biography: { type: "string", example: "Tatuadora há 8 anos, especialista em fine line." },
          profilePhotoUrl: { type: "string", nullable: true, example: "/tattoo-artist/3f2c.../profile-photo?v=1792888967167" }
        }
      },
      TattooArtistPortfolio: {
        type: "object",
        properties: {
          tattooArtistId: { type: "string" },
          description: { type: "string" },
          photos: {
            type: "array",
            items: { type: "object", properties: { id: { type: "string" }, url: { type: "string", example: "/portfolio-photos/3f2c..." } } }
          }
        }
      },
      Notification: {
        type: "object",
        properties: {
          id: { type: "string" },
          type: { type: "string", enum: ["BOOKING_REQUESTED", "BOOKING_APPROVED", "BOOKING_REJECTED", "BOOKING_CANCELLED", "BOOKING_NO_SHOW", "REVIEW_REQUESTED", "NEW_MESSAGE"] },
          role: { type: "string", enum: ["TATTOO_ARTIST", "TATTOO_STUDIO"], description: "Perfil que recebeu a notificação" },
          read: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          counterpartName: { type: "string", description: "Nome do estúdio ou do tatuador do outro lado" },
          reviewed: { type: "boolean", nullable: true, description: "Só nos pedidos de avaliação: se o perfil já avaliou" },
          lastMessage: { allOf: [{ $ref: "#/components/schemas/ChatMessage" }], nullable: true, description: "Só nas notificações de mensagem: a última mensagem da conversa" },
          booking: { type: "object", description: "Agendamento com status, dias e valores" }
        }
      },
      ChatMessage: {
        type: "object",
        properties: {
          id: { type: "string" },
          bookingId: { type: "string" },
          senderRole: { type: "string", enum: ["TATTOO_ARTIST", "TATTOO_STUDIO"] },
          body: { type: "string", maxLength: 1000 },
          createdAt: { type: "string", format: "date-time" },
          readAt: { type: "string", format: "date-time", nullable: true }
        }
      },
      ChatState: {
        type: "object",
        properties: {
          bookingId: { type: "string" },
          viewerRole: { type: "string", enum: ["TATTOO_ARTIST", "TATTOO_STUDIO"] },
          counterpartName: { type: "string" },
          open: { type: "boolean", description: "Aberta do pedido até o fim do último dia do guest" },
          closedReason: { type: "string", nullable: true, enum: ["FINISHED", "REJECTED", "CANCELLED", "NO_SHOW"] }
        }
      },
      ChatConversation: {
        type: "object",
        properties: {
          bookingId: { type: "string" },
          role: { type: "string", enum: ["TATTOO_ARTIST", "TATTOO_STUDIO"] },
          counterpartName: { type: "string" },
          open: { type: "boolean" },
          closedReason: { type: "string", nullable: true, enum: ["FINISHED", "REJECTED", "CANCELLED", "NO_SHOW"] },
          unreadCount: { type: "integer" },
          lastMessage: { allOf: [{ $ref: "#/components/schemas/ChatMessage" }], nullable: true }
        }
      },
      BookingReview: {
        type: "object",
        properties: {
          id: { type: "string" },
          bookingId: { type: "string" },
          authorRole: { type: "string", enum: ["TATTOO_ARTIST", "TATTOO_STUDIO"] },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          comment: { type: "string" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      BookingDetails: {
        type: "object",
        description: "Agendamento com o ponto de vista de quem consulta",
        properties: {
          viewerRole: { type: "string", enum: ["TATTOO_ARTIST", "TATTOO_STUDIO"] },
          counterpartName: { type: "string" },
          myReview: { allOf: [{ $ref: "#/components/schemas/BookingReview" }], nullable: true },
          counterpartReview: { allOf: [{ $ref: "#/components/schemas/BookingReview" }], nullable: true, description: "Só aparece depois que quem consulta também avaliou" },
          canReview: { type: "boolean", description: "O agendamento terminou e quem consulta ainda não avaliou" },
          canDownloadContract: { type: "boolean", description: "Agendamento aprovado" }
        }
      },
      IdentityError: {
        type: "object",
        properties: {
          message: { type: "string" },
          code: {
            type: "string",
            enum: ["IDENTITY_NOT_VERIFIED", "ALREADY_VERIFIED", "INVALID_DATA", "CHALLENGE_INVALID", "TOO_MANY_ATTEMPTS", "NO_RECORD", "CPF_NOT_REGULAR", "DATA_MISMATCH", "FACE_MISMATCH", "NO_FACE", "LIVENESS_FAILED", "CPF_IN_USE", "ANALYSIS_UNAVAILABLE"]
          }
        }
      },
      IdentityStatus: {
        type: "object",
        properties: {
          verified: { type: "boolean" },
          verifiedAt: { type: "string", format: "date-time", nullable: true },
          attemptsRemaining: { type: "integer", description: "Tentativas que ainda restam na janela de 24 horas" }
        }
      },
      IdentityChallenge: {
        type: "object",
        properties: {
          challengeId: { type: "string" },
          action: { type: "string", enum: ["TURN_HEAD", "SMILE"], description: "Ação que a pessoa deve fazer na segunda foto" },
          expiresAt: { type: "string", format: "date-time" }
        }
      },
      PhotoUpload: {
        type: "array",
        maxItems: 10,
        items: {
          type: "object",
          required: ["mimeType", "base64"],
          properties: {
            mimeType: { type: "string", enum: ["image/jpeg", "image/png", "image/webp"] },
            base64: { type: "string", description: "Conteúdo da imagem em base64, até 3 MB" }
          }
        }
      },
      Booking: {
        type: "object",
        properties: {
          id: { type: "string" },
          status: { type: "string", enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "NO_SHOW"] },
          cancelledBy: { type: "string", nullable: true, enum: ["TATTOO_ARTIST", "TATTOO_STUDIO"] },
          penaltyPercentage: { type: "integer", nullable: true },
          penaltyAmount: { type: "number", nullable: true },
          penaltyPaidBy: { type: "string", nullable: true, enum: ["TATTOO_ARTIST", "TATTOO_STUDIO"], description: "Quem paga a multa" },
          cancellationPreview: { type: "object", nullable: true, description: "Multa que seria cobrada se cancelasse hoje" },
          chargeType: { type: "string", enum: ["DAILY_RATE", "PERCENTAGE"] },
          totalAmount: { type: "number", nullable: true, description: "Soma das diárias; null na porcentagem" },
          days: {
            type: "array",
            items: {
              type: "object",
              properties: {
                date: { type: "string", format: "date" },
                dailyRate: { type: "number", nullable: true },
                percentageValue: { type: "number", nullable: true }
              }
            }
          },
          tattooArtist: { type: "object" },
          tattooStudio: { type: "object" },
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
                required: ["description", "capacity", "additionalInformation"],
                properties: {
                  description: { type: "string", example: "Descrição do estúdio" },
                  capacity: { type: "integer", example: 2, description: "Quantos tatuadores o estúdio recebe por dia" },
                  additionalInformation: { 
                    type: "array",
                    items: {
                      required: ["kind", "description"],
                      properties: {
                        kind: { type: "string", enum: ["STANDARD_FACILITIES", "AMENITIES", "ACCESSIBILITY"] },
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
    "/tattoo-studio/search": {
      get: {
        tags: ["TattooStudio"],
        summary: "Buscar estúdios com filtros",
        description: "Listas (structure, amenities, accessibility) são parâmetros repetidos: ?amenities=Wi-fi&amenities=Frigobar. Com startDate/endDate, só voltam estúdios com pelo menos um dia disponível no período.",
        parameters: [
          { name: "city", in: "query", schema: { type: "string" } },
          { name: "state", in: "query", schema: { type: "string", example: "RS" } },
          { name: "startDate", in: "query", schema: { type: "string", format: "date" } },
          { name: "endDate", in: "query", schema: { type: "string", format: "date" } },
          { name: "percentageMin", in: "query", schema: { type: "number" } },
          { name: "percentageMax", in: "query", schema: { type: "number" } },
          { name: "dailyRateMin", in: "query", schema: { type: "number" } },
          { name: "dailyRateMax", in: "query", schema: { type: "number" } },
          { name: "structure", in: "query", schema: { type: "array", items: { type: "string" } }, style: "form", explode: true },
          { name: "amenities", in: "query", schema: { type: "array", items: { type: "string" } }, style: "form", explode: true },
          { name: "accessibility", in: "query", schema: { type: "array", items: { type: "string" } }, style: "form", explode: true }
        ],
        responses: {
          "200": { description: "Estúdios encontrados", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/StudioSearchResult" } } } } },
          "400": { description: "Filtros inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-studio/{id}/availability": {
      get: {
        tags: ["TattooStudio"],
        summary: "Disponibilidade do estúdio por dia",
        description: "Padrão: de hoje até 60 dias. Máximo de 92 dias.",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
          { name: "from", in: "query", schema: { type: "string", format: "date" } },
          { name: "to", in: "query", schema: { type: "string", format: "date" } }
        ],
        responses: {
          "200": { description: "Dias do período", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/DayAvailability" } } } } },
          "404": { description: "Estúdio não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-studio/{id}/opening-hours": {
      put: {
        tags: ["TattooStudio"],
        summary: "Substituir horários e valores da semana",
        description: "Só o próprio estúdio. Envie um item por dia aberto; dias ausentes ficam fechados.",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["openingHours"],
                properties: { openingHours: { type: "array", items: { $ref: "#/components/schemas/OpeningHour" } } }
              }
            }
          }
        },
        responses: {
          "200": { description: "Horários salvos", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/OpeningHour" } } } } },
          "400": { description: "Dados inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não é o dono do estúdio", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Estúdio não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/bookings": {
      post: {
        tags: ["Bookings"],
        summary: "Criar agendamento (tatuador logado)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["tattooStudioId", "chargeType", "dates"],
                properties: {
                  tattooStudioId: { type: "string" },
                  chargeType: { type: "string", enum: ["DAILY_RATE", "PERCENTAGE"] },
                  dates: { type: "array", items: { type: "string", format: "date", example: "2026-10-26" } }
                }
              }
            }
          }
        },
        responses: {
          "201": { description: "Agendamento criado como PENDING", content: { "application/json": { schema: { $ref: "#/components/schemas/Booking" } } } },
          "400": { description: "Datas inválidas, passadas, estúdio fechado ou sem a forma de cobrança", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "A conta não é de tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Estúdio não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "409": { description: "Dia sem lugar ou tatuador já agendado no dia", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/bookings/tattoo-artist": {
      get: {
        tags: ["Bookings"],
        summary: "Agendamentos do tatuador logado",
        responses: {
          "200": { description: "Agendamentos", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Booking" } } } } },
          "403": { description: "A conta não é de tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/bookings/tattoo-studio": {
      get: {
        tags: ["Bookings"],
        summary: "Agendamentos do estúdio logado",
        responses: {
          "200": { description: "Agendamentos", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Booking" } } } } },
          "403": { description: "A conta não é de estúdio", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/bookings/{id}/{action}": {
      patch: {
        tags: ["Bookings"],
        summary: "Aprovar ou recusar (estúdio), cancelar (tatuador ou estúdio) ou registrar não comparecimento (estúdio)",
        description: "Cancelar um agendamento aprovado gera multa para quem cancela, conforme a antecedência. O não comparecimento só pode ser registrado do primeiro ao último dia do agendamento e gera multa de 50% para o tatuador.",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
          { name: "action", in: "path", required: true, schema: { type: "string", enum: ["approve", "reject", "cancel", "no-show"] } }
        ],
        responses: {
          "200": { description: "Agendamento atualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/Booking" } } } },
          "403": { description: "Sem permissão para esta ação", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Agendamento não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "409": { description: "Status atual não permite a ação", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-studio/{id}/environments": {
      get: {
        tags: ["StudioPhotos"],
        summary: "Ambientes e fotos do estúdio",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Ambientes", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/StudioEnvironment" } } } } },
          "404": { description: "Estúdio não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      },
      post: {
        tags: ["StudioPhotos"],
        summary: "Criar ambiente com fotos (só o próprio estúdio)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "photos"],
                properties: { name: { type: "string", example: "Sala de procedimento" }, photos: { $ref: "#/components/schemas/PhotoUpload" } }
              }
            }
          }
        },
        responses: {
          "201": { description: "Ambiente criado", content: { "application/json": { schema: { $ref: "#/components/schemas/StudioEnvironment" } } } },
          "400": { description: "Nome ou fotos inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não é o dono do estúdio", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/environments/{id}/photos": {
      post: {
        tags: ["StudioPhotos"],
        summary: "Adicionar fotos a um ambiente",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", required: ["photos"], properties: { photos: { $ref: "#/components/schemas/PhotoUpload" } } } } }
        },
        responses: {
          "201": { description: "Ambiente atualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/StudioEnvironment" } } } },
          "400": { description: "Fotos inválidas", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não é o dono do estúdio", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Ambiente não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/environments/{id}": {
      delete: {
        tags: ["StudioPhotos"],
        summary: "Excluir ambiente e suas fotos",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "204": { description: "Excluído" },
          "403": { description: "Não é o dono do estúdio", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Ambiente não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/photos/{id}": {
      get: {
        tags: ["StudioPhotos"],
        summary: "Arquivo da foto (público)",
        security: [],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Imagem", content: { "image/jpeg": {}, "image/png": {}, "image/webp": {} } },
          "404": { description: "Foto não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      },
      delete: {
        tags: ["StudioPhotos"],
        summary: "Excluir foto",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "204": { description: "Excluída" },
          "403": { description: "Não é o dono do estúdio", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Foto não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-artist/{id}/profile": {
      get: {
        tags: ["TattooArtistProfile"],
        summary: "Perfil do tatuador: nome, biografia e foto de perfil",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Perfil", content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistProfile" } } } },
          "404": { description: "Tatuador não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-artist/{id}/biography": {
      put: {
        tags: ["TattooArtistProfile"],
        summary: "Editar a biografia (só o próprio tatuador, até 500 caracteres)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", required: ["biography"], properties: { biography: { type: "string", maxLength: 500 } } } } }
        },
        responses: {
          "200": { description: "Perfil atualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistProfile" } } } },
          "400": { description: "Biografia inválida", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não é o próprio tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-artist/{id}/profile-photo": {
      get: {
        tags: ["TattooArtistProfile"],
        summary: "Arquivo da foto de perfil (público)",
        security: [],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Imagem", content: { "image/jpeg": {}, "image/png": {}, "image/webp": {} } },
          "404": { description: "Sem foto de perfil", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      },
      put: {
        tags: ["TattooArtistProfile"],
        summary: "Definir ou trocar a foto de perfil (só o próprio tatuador, até 3 MB)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["mimeType", "base64"],
                properties: { mimeType: { type: "string", enum: ["image/jpeg", "image/png", "image/webp"] }, base64: { type: "string" } }
              }
            }
          }
        },
        responses: {
          "200": { description: "Perfil atualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistProfile" } } } },
          "400": { description: "Foto inválida", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não é o próprio tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      },
      delete: {
        tags: ["TattooArtistProfile"],
        summary: "Remover a foto de perfil",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "204": { description: "Removida" },
          "403": { description: "Não é o próprio tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-artist/{id}/portfolio": {
      get: {
        tags: ["TattooArtistPortfolio"],
        summary: "Portfólio do tatuador: descrição e fotos",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Portfólio", content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistPortfolio" } } } },
          "404": { description: "Tatuador não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      },
      put: {
        tags: ["TattooArtistPortfolio"],
        summary: "Editar a descrição do portfólio (só o próprio tatuador, até 1000 caracteres)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", required: ["description"], properties: { description: { type: "string", maxLength: 1000 } } } } }
        },
        responses: {
          "200": { description: "Portfólio atualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistPortfolio" } } } },
          "400": { description: "Descrição inválida", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não é o próprio tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-artist/{id}/portfolio/photos": {
      post: {
        tags: ["TattooArtistPortfolio"],
        summary: "Adicionar fotos ao portfólio (só o próprio tatuador)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", required: ["photos"], properties: { photos: { $ref: "#/components/schemas/PhotoUpload" } } } } }
        },
        responses: {
          "201": { description: "Portfólio atualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/TattooArtistPortfolio" } } } },
          "400": { description: "Fotos inválidas", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não é o próprio tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/portfolio-photos/{id}": {
      get: {
        tags: ["TattooArtistPortfolio"],
        summary: "Arquivo da foto do portfólio (público)",
        security: [],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Imagem", content: { "image/jpeg": {}, "image/png": {}, "image/webp": {} } },
          "404": { description: "Foto não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      },
      delete: {
        tags: ["TattooArtistPortfolio"],
        summary: "Excluir foto do portfólio (só o próprio tatuador)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "204": { description: "Excluída" },
          "403": { description: "Não é o próprio tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Foto não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "Notificações do usuário logado, mais recentes primeiro (gera os pedidos de avaliação de guests já terminados)",
        responses: {
          "200": { description: "Notificações", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Notification" } } } } }
        }
      }
    },
    "/notifications/read-all": {
      patch: {
        tags: ["Notifications"],
        summary: "Marcar todas como lidas",
        responses: { "204": { description: "Marcadas" } }
      }
    },
    "/notifications/{id}/read": {
      patch: {
        tags: ["Notifications"],
        summary: "Marcar uma notificação como lida",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "204": { description: "Marcada" },
          "404": { description: "Notificação não encontrada", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/chats": {
      get: {
        tags: ["Chat"],
        summary: "Conversas do usuário logado (abertas ou com histórico), mais recentes primeiro",
        responses: {
          "200": { description: "Conversas", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/ChatConversation" } } } } }
        }
      }
    },
    "/bookings/{id}/messages": {
      get: {
        tags: ["Chat"],
        summary: "Mensagens do chat do agendamento, em ordem cronológica (só quem participa; após o fim fica somente leitura)",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
          { name: "before", in: "query", required: false, schema: { type: "string", format: "uuid" }, description: "Id da mensagem mais antiga já carregada" },
          { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 100, default: 30 } }
        ],
        responses: {
          "200": {
            description: "Página de mensagens e estado da conversa",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    messages: { type: "array", items: { $ref: "#/components/schemas/ChatMessage" } },
                    hasMore: { type: "boolean" },
                    chat: { $ref: "#/components/schemas/ChatState" }
                  }
                }
              }
            }
          },
          "403": { description: "Não participa do agendamento", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Agendamento não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      },
      post: {
        tags: ["Chat"],
        summary: "Enviar mensagem (só enquanto a conversa está aberta; até 20 por minuto)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", required: ["body"], properties: { body: { type: "string", minLength: 1, maxLength: 1000 } } }
            }
          }
        },
        responses: {
          "201": { description: "Mensagem enviada", content: { "application/json": { schema: { $ref: "#/components/schemas/ChatMessage" } } } },
          "400": { description: "Mensagem inválida (code INVALID_MESSAGE)", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não participa do agendamento", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Agendamento não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "409": { description: "Conversa encerrada (code CHAT_CLOSED)", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "429": { description: "Muitas mensagens (code TOO_MANY_MESSAGES)", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/bookings/{id}/messages/read": {
      post: {
        tags: ["Chat"],
        summary: "Marcar como lidas as mensagens recebidas e a notificação da conversa",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "204": { description: "Marcadas" },
          "403": { description: "Não participa do agendamento", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Agendamento não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/bookings/{id}": {
      get: {
        tags: ["Bookings"],
        summary: "Detalhe do agendamento (só quem participa)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Agendamento", content: { "application/json": { schema: { $ref: "#/components/schemas/BookingDetails" } } } },
          "403": { description: "Não participa do agendamento", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Agendamento não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/bookings/{id}/review": {
      post: {
        tags: ["Bookings"],
        summary: "Avaliar o outro lado depois do término do guest (uma vez por perfil)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rating"],
                properties: { rating: { type: "integer", minimum: 1, maximum: 5 }, comment: { type: "string", maxLength: 1000 } }
              }
            }
          }
        },
        responses: {
          "201": { description: "Avaliação criada", content: { "application/json": { schema: { $ref: "#/components/schemas/BookingReview" } } } },
          "400": { description: "Nota ou comentário inválidos", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Não participa do agendamento", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "409": { description: "Agendamento ainda não terminou ou já avaliado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/bookings/{id}/contract": {
      get: {
        tags: ["Bookings"],
        summary: "Contrato do agendamento aprovado em PDF (só quem participa)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Arquivo PDF", content: { "application/pdf": { schema: { type: "string", format: "binary" } } } },
          "403": { description: "Não participa do agendamento", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Agendamento não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "409": { description: "Agendamento não está aprovado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/identity": {
      get: {
        tags: ["Identity"],
        summary: "Situação da verificação de identidade do usuário logado",
        responses: {
          "200": { description: "Situação", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityStatus" } } } }
        }
      }
    },
    "/identity/challenges": {
      post: {
        tags: ["Identity"],
        summary: "Cria o desafio de prova de vida (uso único, expira em 2 minutos)",
        responses: {
          "201": { description: "Desafio", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityChallenge" } } } },
          "409": { description: "Identidade já verificada", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityError" } } } },
          "429": { description: "Limite de tentativas atingido", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityError" } } } }
        }
      }
    },
    "/identity/verify": {
      post: {
        tags: ["Identity"],
        summary: "Verifica a identidade: CPF e nascimento na base, prova de vida e comparação facial com a foto de referência",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["challengeId", "cpf", "birthDate", "frontal", "action"],
                properties: {
                  challengeId: { type: "string" },
                  cpf: { type: "string", example: "529.982.247-25" },
                  birthDate: { type: "string", format: "date", example: "1990-05-21" },
                  frontal: { type: "object", description: "Foto de frente", properties: { mimeType: { type: "string", enum: ["image/jpeg"] }, base64: { type: "string" } } },
                  action: { type: "object", description: "Foto fazendo a ação do desafio", properties: { mimeType: { type: "string", enum: ["image/jpeg"] }, base64: { type: "string" } } }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Identidade verificada" },
          "400": { description: "Dados inválidos ou desafio expirado ou já usado", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityError" } } } },
          "409": { description: "Já verificada ou CPF já verificado em outra conta", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityError" } } } },
          "422": { description: "Verificação reprovada (NO_RECORD, CPF_NOT_REGULAR, DATA_MISMATCH, FACE_MISMATCH, NO_FACE ou LIVENESS_FAILED)", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityError" } } } },
          "429": { description: "Limite de tentativas atingido", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityError" } } } },
          "503": { description: "Análise facial indisponível", content: { "application/json": { schema: { $ref: "#/components/schemas/IdentityError" } } } }
        }
      }
    },
    "/favorites": {
      get: {
        tags: ["Favorites"],
        summary: "Estúdios favoritos do tatuador logado (mais recentes primeiro)",
        responses: {
          "200": { description: "Favoritos", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/StudioSearchResult" } } } } },
          "403": { description: "A conta não é de tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/favorites/{tattooStudioId}": {
      put: {
        tags: ["Favorites"],
        summary: "Favoritar estúdio (repetir não gera erro)",
        parameters: [{ name: "tattooStudioId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "{ favorited: true }" },
          "403": { description: "A conta não é de tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "404": { description: "Estúdio não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      },
      delete: {
        tags: ["Favorites"],
        summary: "Desfavoritar estúdio",
        parameters: [{ name: "tattooStudioId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "{ favorited: false }" },
          "403": { description: "A conta não é de tatuador", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-artist/{id}/reviews": {
      get: {
        tags: ["TattooArtist"],
        summary: "Avaliações que os estúdios fizeram do tatuador (5 por página, mais recentes primeiro)",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } }
        ],
        responses: {
          "200": {
            description: "Média, total e a página pedida",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    average: { type: "number", nullable: true, example: 4.8 },
                    total: { type: "integer", example: 12 },
                    page: { type: "integer" },
                    pageSize: { type: "integer", example: 5 },
                    totalPages: { type: "integer" },
                    items: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          id: { type: "string" },
                          authorName: { type: "string", example: "Estúdio Atemporal" },
                          rating: { type: "integer", example: 5 },
                          comment: { type: "string" },
                          createdAt: { type: "string", format: "date-time" }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": { description: "Tatuador não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
    "/tattoo-studio/{id}/reviews": {
      get: {
        tags: ["TattooStudio"],
        summary: "Avaliações que os tatuadores fizeram do estúdio (5 por página, mais recentes primeiro)",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } }
        ],
        responses: {
          "200": {
            description: "Média, total e a página pedida",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    average: { type: "number", nullable: true, example: 4.8 },
                    total: { type: "integer", example: 12 },
                    page: { type: "integer" },
                    pageSize: { type: "integer", example: 5 },
                    totalPages: { type: "integer" },
                    items: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          id: { type: "string" },
                          authorName: { type: "string", example: "Adriana Raubach" },
                          rating: { type: "integer", example: 5 },
                          comment: { type: "string" },
                          createdAt: { type: "string", format: "date-time" }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": { description: "Estúdio não encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
        }
      }
    },
  }
};
