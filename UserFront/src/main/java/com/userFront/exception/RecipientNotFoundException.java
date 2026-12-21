package com.userFront.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/** Thrown when a recipient does not exist or is not owned by the current user (deliberately indistinguishable). */
@ResponseStatus(value = HttpStatus.NOT_FOUND, reason = "Recipient not found")
public class RecipientNotFoundException extends RuntimeException {
}
