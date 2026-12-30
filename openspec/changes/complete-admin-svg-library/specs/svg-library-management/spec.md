# Spec Delta

## Purpose

Lets administrators add, find and maintain icons with accurate information about what was saved and what each action will affect.

## ADDED Requirements

### Requirement: Library table shows icon details
The library SHALL show each icon's preview, title, slug, visibility, file size, view count, copy count and date added.

#### Scenario: Viewing the library
- **WHEN** an administrator opens the SVG page
- **THEN** each listed icon shows these details and the total number of matches is visible

### Requirement: Sort the library
The library SHALL be sortable by date added, title, views and copies, in either direction, and the choice SHALL survive a page reload.

#### Scenario: Most viewed first
- **WHEN** an administrator sorts by views, descending
- **THEN** icons are ordered from most to least viewed across all pages

### Requirement: Admin previews are not views
Showing an icon's preview in the admin area MUST NOT increase its view count or record a usage event.

#### Scenario: Opening the library
- **WHEN** an administrator opens a page of 100 icons
- **THEN** no view count changes as a result

### Requirement: Only supported fields are offered
The admin forms SHALL offer only details that the system stores: title and visibility.

#### Scenario: Editing an icon
- **WHEN** an administrator edits an icon
- **THEN** title and visibility can be changed, and no tag or category input is shown

### Requirement: Upload limits are stated and enforced
The upload form SHALL accept SVG files up to 2 MB and state that limit.

#### Scenario: File too large
- **WHEN** an administrator selects a 3 MB SVG
- **THEN** the form explains the 2 MB limit and does not send the file

### Requirement: Bulk paste reports each failure
After a bulk paste, the system SHALL report how many icons were saved and SHALL keep each failed item in the form with its reason.

#### Scenario: Partial failure
- **WHEN** an administrator submits five items and two are invalid
- **THEN** three are saved, and the two failed items stay editable with their reasons

#### Scenario: Too many items
- **WHEN** the form already holds 50 items
- **THEN** no further item can be added and the limit is stated

### Requirement: Copy an icon's URL
The library SHALL let an administrator copy the public URL of an icon.

#### Scenario: Copying
- **WHEN** an administrator uses the copy action on an icon
- **THEN** its public icon URL is on the clipboard and the page confirms it

### Requirement: Deletion warns about published links
Before deleting an icon, the system SHALL require confirmation that names the icon and states that published links using it will stop showing it.

#### Scenario: Cancelled deletion
- **WHEN** an administrator cancels the confirmation
- **THEN** the icon is not deleted
