import { applyDecorators } from '@nestjs/common';
import { ValidateBody, ValidateResponse, ValidateParams } from '@infrastructure/decorators/zod.decorators';
import {
    UserIdParamSchema,
    UserNameParamSchema,
    UserIdOnlyResponseSchema,
    UserPhoneParamSchema,
    UserByPhoneResponseSchema,
    CreateUserInputSchema,
    CreateUserResponseSchema,
    UserGetByIdResponseSchema,
    NameByIdResponseSchema,
    UserListResponseSchema,
    UpsertUsersBulkInputSchema,
    UpsertUsersBulkResponseSchema,
    UserIdsParamSchema,
    GetUsersByIdsResponseSchema,
    UserSearchKeyParamSchema,
    UserIdsByKeyResponseSchema,
} from '../dto/user.schema';


/**
 * POST api/user
 */
export function CreateUserContract() {
    return applyDecorators(
        ValidateBody(CreateUserInputSchema),
        ValidateResponse(CreateUserResponseSchema),
    );
}

/**
 * GET api/user
 */
export function GetAllUsersContract() {
    return applyDecorators(
        ValidateResponse(UserListResponseSchema),
    );
}

/**
 * POST api/user/upsert
 */
export function UpsertUsersBulkContract() {
    return applyDecorators(
        ValidateBody(UpsertUsersBulkInputSchema),
        ValidateResponse(UpsertUsersBulkResponseSchema),
    );
}

/**
 * GET api/user/batch/:ids
 */
export function GetUsersByIdsContract() {
    return applyDecorators(
        ValidateParams(UserIdsParamSchema),
        ValidateResponse(GetUsersByIdsResponseSchema),
    );
}

/**
 * PATCH api/user/:id — body validated with ZodBody on the handler (not ValidateBody on the method).
 */
export function UpdateUserContract() {
    return applyDecorators(ValidateResponse(CreateUserResponseSchema));
}

/**
 * DELETE api/user/:id
 */
export function DeleteUserContract() {
    return applyDecorators(
        ValidateParams(UserIdParamSchema),
        ValidateResponse(CreateUserResponseSchema),
    );
}


/**
 * GET api/user/:id
 */
export function GetUserByIdContract() {
    return applyDecorators(
        ValidateParams(UserIdParamSchema),
        ValidateResponse(UserGetByIdResponseSchema),
    );
}


/**
 * GET api/user/get-name-by-id/:id
 */
export function GetNameByIdContract() {
    return applyDecorators(
        ValidateParams(UserIdParamSchema),
        ValidateResponse(NameByIdResponseSchema),
    );
}


/**
 * GET api/user/id/:userName
 */
export function GetUserIdByUsernameContract() {
    return applyDecorators(
        ValidateParams(UserNameParamSchema),
        ValidateResponse(UserIdOnlyResponseSchema),
    );
}


/**
 * GET api/user/by-phone/:phoneNumber
 */
export function FindByPhoneContract() {
    return applyDecorators(
        ValidateParams(UserPhoneParamSchema),
        ValidateResponse(UserByPhoneResponseSchema),
    );
}


/**
 * GET api/user/by-value/:value
 */
export function GetUserIdsByKeyContract() {
    return applyDecorators(
        ValidateParams(UserSearchKeyParamSchema),
        ValidateResponse(UserIdsByKeyResponseSchema),
    );
}
