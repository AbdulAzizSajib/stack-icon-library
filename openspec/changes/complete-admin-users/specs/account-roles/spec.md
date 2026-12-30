# Spec Delta

## Purpose

Defines how accounts receive a role, so that administrator access is only ever granted deliberately by an existing administrator.

## ADDED Requirements

### Requirement: Self-registered accounts are not administrators
The system SHALL assign the `USER` role to every account created through public registration, whichever sign-up method is used.

#### Scenario: Email registration
- **WHEN** a visitor registers with a name, email and password
- **THEN** the new account has the `USER` role

#### Scenario: First Google sign-in
- **WHEN** a visitor signs in with Google and has no account
- **THEN** the new account has the `USER` role

### Requirement: Clients cannot choose their own role
The system MUST NOT let a public sign-up or profile update request set or change an account's role.

#### Scenario: Role supplied at sign-up
- **WHEN** a public sign-up request includes the role `ADMIN`
- **THEN** no account with the `ADMIN` role is created

#### Scenario: Role supplied in a profile update
- **WHEN** a signed-in `USER` sends a profile update that includes the role `ADMIN`
- **THEN** the account's role stays `USER`

### Requirement: Administrators can create administrators
The system SHALL let an administrator create another administrator with a name, email, password and optional contact number, and the new administrator SHALL be able to sign in immediately.

#### Scenario: Successful creation
- **WHEN** an administrator submits valid details for an unused email
- **THEN** an `ADMIN` account is created and can sign in with that password without an email verification step

#### Scenario: Email already in use
- **WHEN** the submitted email belongs to an existing account
- **THEN** the request is rejected with a conflict error and the existing account is unchanged

#### Scenario: Caller is not an administrator
- **WHEN** a visitor or a `USER` attempts to create an administrator
- **THEN** the request is rejected and no account is created
