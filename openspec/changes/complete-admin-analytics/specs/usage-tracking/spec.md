# Spec Delta

## Purpose

Defines which icon usage is recorded and what is stored about it, so that analytics reflect real use while respecting visitors' privacy.

## ADDED Requirements

### Requirement: Record copied links
When a visitor copies an icon URL on the public site, the system SHALL record one link-copy event for each icon in that URL and increase each icon's copy count by one.

#### Scenario: Several icons copied
- **WHEN** a visitor copies a URL containing three icons
- **THEN** three link-copy events are recorded, one per icon

#### Scenario: Copy fails
- **WHEN** the browser refuses clipboard access
- **THEN** no copy event is recorded

### Requirement: Tracking never interrupts visitors
A failure to record usage MUST NOT prevent or delay copying a URL or serving an icon, and MUST NOT show an error to the visitor.

#### Scenario: Tracking unavailable
- **WHEN** usage cannot be recorded
- **THEN** the URL is still copied with its usual confirmation, and icons are still served

### Requirement: Own pages do not count as views
The system MUST NOT record a view or increase a view count when an icon is requested by a page of the Stack Symbols site.

#### Scenario: Browsing the catalog
- **WHEN** a visitor's browser loads icon thumbnails on the public site
- **THEN** no views are recorded

#### Scenario: Icon used on another site
- **WHEN** an icon is requested from another site or without a referrer
- **THEN** one view is recorded for each icon served

### Requirement: Store limited context
Usage events SHALL include the country and the referring site's hostname when they can be determined, and MUST NOT include the visitor's IP address or the full referring URL.

#### Scenario: Referrer with a path
- **WHEN** an icon is requested from `https://example.com/profile?user=1`
- **THEN** the event stores `example.com` and nothing else from that address

#### Scenario: Unknown origin
- **WHEN** country or referrer cannot be determined
- **THEN** the event is recorded with that value empty
