/**
 * SDK error hierarchy. Vendored from the legacy @future-agi/sdk package so
 * agent-learning-kit owns its own error types.
 */
export class SDKException extends Error {
    constructor(message, cause) {
        super(message ||
            (cause
                ? `An SDK error occurred, caused by: ${cause.message}`
                : "An unknown error occurred in the SDK."));
        this.name = this.constructor.name;
        this.customMessage = message;
        this.cause = cause;
        Object.setPrototypeOf(this, new.target.prototype);
    }
    getMessage() {
        if (this.customMessage)
            return this.customMessage;
        if (this.cause)
            return `An SDK error occurred, caused by: ${this.cause.message}`;
        return "An unknown error occurred in the SDK.";
    }
    getErrorCode() {
        return "UNKNOWN_SDK_ERROR";
    }
}
export class MissingAuthError extends SDKException {
    constructor(fiApiKey, fiSecretKey, cause) {
        super(undefined, cause);
        this.missingApiKey = !fiApiKey;
        this.missingSecretKey = !fiSecretKey;
    }
    getMessage() {
        const missing = [];
        if (this.missingApiKey)
            missing.push("'fi_api_key'");
        if (this.missingSecretKey)
            missing.push("'fi_secret_key'");
        return ("FI Client could not obtain credentials. Pass fi_api_key and fi_secret_key " +
            "directly or set FI_API_KEY / FI_SECRET_KEY env vars.\n" +
            `Missing: ${missing.join(", ")}`);
    }
    getErrorCode() {
        return "MISSING_FI_CLIENT_AUTHENTICATION";
    }
}
export class InvalidAuthError extends SDKException {
    constructor(message, cause) {
        super(message ||
            "Invalid FI Client Authentication, please check your API key and secret key.", cause);
    }
    getErrorCode() {
        return "INVALID_FI_CLIENT_AUTHENTICATION";
    }
}
export class InvalidValueType extends SDKException {
    constructor(valueName, value, correctType, cause) {
        super(`${valueName} with value ${JSON.stringify(value)} is of type ${typeof value}, but expected from ${correctType}.`, cause);
        this.valueName = valueName;
        this.value = value;
        this.correctType = correctType;
    }
    getErrorCode() {
        return "INVALID_VALUE_TYPE";
    }
}
export class MissingRequiredKey extends SDKException {
    constructor(fieldName, missingKey, cause) {
        super(`Missing required key '${missingKey}' in ${fieldName}. Please check your configuration or API documentation.`, cause);
        this.fieldName = fieldName;
        this.missingKey = missingKey;
    }
    getErrorCode() {
        return "MISSING_REQUIRED_KEY";
    }
}
export class MissingRequiredConfigForEvalTemplate extends SDKException {
    constructor(missingKey, evalTemplateName, cause) {
        super(`Missing required config '${missingKey}' for eval template '${evalTemplateName}'.`, cause);
        this.missingKey = missingKey;
        this.evalTemplateName = evalTemplateName;
    }
    getErrorCode() {
        return "MISSING_EVAL_TEMPLATE_CONFIG";
    }
}
export class DatasetNotFoundError extends SDKException {
    constructor(message, cause) {
        super(message || "No existing dataset found for current dataset name.", cause);
    }
    getErrorCode() {
        return "DATASET_NOT_FOUND";
    }
}
export class RateLimitError extends SDKException {
    constructor(message, cause) {
        super(message || "Rate limit exceeded.", cause);
    }
    getErrorCode() {
        return "RATE_LIMIT_EXCEEDED";
    }
}
export class ServerError extends SDKException {
    constructor(message, cause) {
        super(message || "Internal server error.", cause);
    }
    getErrorCode() {
        return "SERVER_ERROR";
    }
}
export class ServiceUnavailableError extends SDKException {
    constructor(message, cause) {
        super(message || "Service unavailable, please try again later.", cause);
    }
    getErrorCode() {
        return "SERVICE_UNAVAILABLE";
    }
}
