import {
    applyDecorators,
    Body,
    UsePipes,
    UseInterceptors,
  } from "@nestjs/common";
  import { ZodTypeAny } from "zod";
import { ZodResponseInterceptor } from "@infrastructure/interceptors/zod-response.interceptor";
import { ZodValidationPipe } from "@infrastructure/pipes/zod-validation.pipe";

  
  /**
   * Body validation decorator
   */
  export function ValidateBody(schema: ZodTypeAny) {
    return applyDecorators(
      UsePipes(new ZodValidationPipe(schema))
    );
  }

  /**
   * Apply Zod validation to the request body only. Use on PATCH/PUT routes that also
   * take a route param; method-level ValidateBody runs the body schema on every handler
   * argument and fails when the id param is a string.
   */
  export function ZodBody(schema: ZodTypeAny) {
    return Body(new ZodValidationPipe(schema));
  }
  
  /**
   * Params validation decorator
   */
  export function ValidateParams(schema: ZodTypeAny) {
    return applyDecorators(
      UsePipes(new ZodValidationPipe(schema))
    );
  }
  
  /**
   * Response validation decorator
   */
  export function ValidateResponse(schema: ZodTypeAny) {
    return applyDecorators(
      UseInterceptors(new ZodResponseInterceptor(schema))
    );
  }