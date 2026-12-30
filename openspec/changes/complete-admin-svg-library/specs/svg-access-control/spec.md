# Spec Delta

## Purpose

Defines who may add, change, remove and list icons, while guaranteeing that icon links already published elsewhere keep working.

## ADDED Requirements

### Requirement: Only administrators can change the library
The system MUST reject requests to upload, bulk-paste, edit or delete icons unless the caller is an administrator.

#### Scenario: Anonymous upload
- **WHEN** a visitor who is not signed in uploads or bulk-pastes an icon
- **THEN** the request is rejected as unauthorized and nothing is stored

#### Scenario: Ordinary user edits or deletes
- **WHEN** a signed-in `USER` tries to edit or delete an icon
- **THEN** the request is rejected as forbidden and the icon is unchanged

### Requirement: Public listing contains only public icons
The system SHALL return only `PUBLIC` icons, and count only those, when the caller of the icon list is not an administrator.

#### Scenario: No visibility filter
- **WHEN** a visitor requests the icon list without a visibility filter
- **THEN** only public icons are returned and counted

#### Scenario: Visitor asks for private icons
- **WHEN** a visitor requests the list filtered to `PRIVATE`
- **THEN** no private icon is returned

#### Scenario: Administrator lists everything
- **WHEN** an administrator requests the list without a visibility filter
- **THEN** icons of every visibility are returned

### Requirement: Published icon links keep working
The system SHALL keep serving icon URLs in the existing format, for single and combined icons, without sign-in and regardless of visibility.

#### Scenario: Combined icon link
- **WHEN** anyone opens `/svg/react,next,tailwind?w=64&h=64`
- **THEN** one SVG image with those icons in that order is returned

#### Scenario: Icon made private after publishing
- **WHEN** an icon used in a published link is changed to `PRIVATE`
- **THEN** the link still shows the icon
