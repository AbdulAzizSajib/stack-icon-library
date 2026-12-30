# Spec Delta

## Purpose

Lets administrators see how icons are used over time and which ones matter most, using only figures the system actually measures.

## ADDED Requirements

### Requirement: Choose a reporting range
The Analytics page SHALL report on the last 7, 30 or 90 days, default to 30, and keep the chosen range after a page reload.

#### Scenario: Changing the range
- **WHEN** an administrator selects 7 days
- **THEN** every figure and chart on the page covers the last 7 days

### Requirement: Compare totals with the previous period
The page SHALL show total views and link copies for the range, with the change from the preceding period of equal length.

#### Scenario: Earlier data exists
- **WHEN** there were 100 views in the previous period and 150 in the current one
- **THEN** views show 150 and an increase of 50%

#### Scenario: Nothing to compare with
- **WHEN** the previous period has no events
- **THEN** no percentage is shown and the page says there is no earlier data

### Requirement: Daily trend
The page SHALL show views and link copies for each UTC day in the range, including days with no activity.

#### Scenario: Quiet day
- **WHEN** a day in the range has no events
- **THEN** that day appears with a value of zero

### Requirement: Most used icons
The page SHALL list the ten most viewed and the ten most copied icons in the range, with their counts.

#### Scenario: Different leaders
- **WHEN** one icon leads in views and another in copies
- **THEN** each list is ordered by its own count

### Requirement: Countries and referring sites
The page SHALL list the leading countries and referring sites for the range, and state how many events have no recorded value.

#### Scenario: Older events
- **WHEN** the range includes events recorded without a country
- **THEN** they are reported as unknown and not hidden

### Requirement: Only measured figures are shown
The page MUST show only figures derived from recorded data, and SHALL explain that views count icon requests reaching the server, not people.

#### Scenario: No events in range
- **WHEN** no events exist in the selected range
- **THEN** the page says so and shows no sample data

#### Scenario: Data cannot be loaded
- **WHEN** the analytics request fails
- **THEN** the page shows an error with a way to retry

### Requirement: Analytics are restricted
Usage data MUST be available only to administrators.

#### Scenario: Visitor access
- **WHEN** a visitor requests the usage summary
- **THEN** the request is rejected
