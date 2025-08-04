import { Logger, BadRequestException, ConflictException, ForbiddenException, HttpException, HttpStatus, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';

export class NotFoundError extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.NOT_FOUND);
  }
}

export class ValidationError extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.BAD_REQUEST);
  }
}

export class DatabaseError extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

export class UnauthorizedError extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}

export class ForbiddenError extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.FORBIDDEN);
  }
}

export class ConflictError extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.CONFLICT);
  }
}

export class ErrorHandlingUtil {
  private static readonly logger = new Logger(ErrorHandlingUtil.name);

  static handleAxiosError(error: any, action: string = 'HTTP request'): never {
    if (error.response) {
      switch (error.response.status) {
        case 400:
          this.logger.warn(`Bad request error during ${action}`);
          throw new BadRequestException(`Bad request made during ${action}.`);
        case 401:
          this.logger.warn(`Unauthorized error during ${action}`);
          throw new UnauthorizedException(`Unauthorized request made during ${action}.`);
        case 403:
          this.logger.warn(`Forbidden error during ${action}`);
          throw new ForbiddenException(`Forbidden request made during ${action}.`);
        case 404:
          this.logger.warn(`Not found error during ${action}`);
          throw new NotFoundException(`The requested resource was not found during ${action}.`);
        case 409:
          this.logger.warn(`Conflict error during ${action}`);
          throw new ConflictException(`A conflict occurred during ${action}.`);
        default:
          this.logger.error(`Unexpected error during ${action}`, error);
          throw new InternalServerErrorException(`An unexpected error occurred during ${action}.`);
      }
    } else {
      this.logger.error(`Non-axios error during ${action}`, error);
      throw error;
    }
  }
}
