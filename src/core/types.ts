/** What kind of date this is: a due date, the moment something closes, or an event like a midterm */
export type DeadlineKind = "due" | "closes" | "event";

/** Which LMS the feed came from */
export type Source = "brightspace" | "canvas" | "moodle" | "generic";

/** One deadline, in the same shape no matter which LMS it came from */

export interface Deadline {
  kind: DeadlineKind;
  /** Short course code, e.g "CP264" Falls back to the full course name, or "Other" */
  course: string;
  /** Full course name when the feed has one, e.g "Data Structures II" */
  courseName?: string;
  /** Cleaned-up item name, e.g "Assignment 03" */
  title: string;
  /** When it's due */
  due: Date;
  /** True when the feed gave only a date, no time We treat those as 11:59 PM */
  allDay: boolean;
  /** Link to the item in the LMS, if the feed has one */
  url?: string;
  source: Source;
}


/** One calendar event straight from the feed, before we decide whether it's a deadline */
export interface RawEvent {
  /** Unique ID the calendar gives each event, e.g "a6@example.edu" */
  uid: string;
  /** The event's title, e.g "Assignment 04 - Due" The ending says what kind of date it is */
  summary: string;
  /** In Brightspace this holds the course, e.g "CP-264-A - Data Structures II" (sometimes with a room in front) */
  location: string;
  /** The event's details text, it often contains a link to the assignment or quiz " if empty */
  description: string;
  /** Tags some LMSs add (Moodle puts the course here) Usually an empty list for Brightspace */
  categories: string[];
  /** When the event happens, for a deadline this is the due date and time */
  start: Date;
  /** When the event ends, if the feed gives one Usually the same as start for deadlines */
  end?: Date;
  /** True when the feed gave only a date, no time (e.g "due Nov 5") */
  allDay: boolean;
  /** A direct link to the item, if the feed has one Brightspace usually doesn't, so we search the description instead */
  url?: string;
}