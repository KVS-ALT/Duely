/** A fake Brightspace feed, with dates relative to right now, so `duely --demo` always looks realistic */

interface DemoItem {
  course: string;
  summary: string;
  inHours: number; // hours from now; negative means overdue
}

const COURSES: Record<string, string> = {
  CP264: "CP-264-A - Data Structures II",
  CP213: "CP-213-A - Object-Oriented Programming",
  MA238: "MA-238-B - Discrete Mathematics",
};

const ITEMS: DemoItem[] = [
  { course: "CP264", summary: "Assignment 04 - Due", inHours: 5 },
  { course: "CP264", summary: "Lab 06 - Availability Ends", inHours: 52 },
  { course: "CP213", summary: "Project Milestone 2 - Due", inHours: 20 },
  { course: "CP213", summary: "Quiz 6 (Week 7) - Availability Ends", inHours: 98 },
  { course: "MA238", summary: "Problem Set 5 - Due", inHours: 42 },
  { course: "MA238", summary: "Problem Set 6 - Due", inHours: 7 * 24 + 6 },
];

// iCal wants UTC timestamps written as 20261031T235900Z and with no dashes or colons :()
const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function demoFeed(now = new Date()): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//D2L//NONSGML v1.0//EN"];

  ITEMS.forEach((item, i) => {
    // Realistic times: anything a day or more away is due at 11:59 PM, like real assignments.
    // Closer items land at :59 of their hour, so the countdown still reads correctly.
    const due = new Date(now.getTime() + item.inHours * 3_600_000);
    if (item.inHours >= 24) due.setHours(23, 59, 0, 0);
    else due.setMinutes(59, 0, 0);
    lines.push(
      "BEGIN:VEVENT",
      `UID:duely-demo-${i}@example.edu`,
      `DTSTAMP:${icsDate(now)}`,
      `DTSTART:${icsDate(due)}`,
      `SUMMARY:${item.summary}`,
      `LOCATION:${COURSES[item.course]}`,
      "END:VEVENT",
    );
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
