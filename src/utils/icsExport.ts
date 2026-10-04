import { TimetableResult, TimetableSlot } from '../types';

/**
 * Generates standard iCalendar (.ics) file content from the timetable slots.
 * Suitable for import into Google Calendar, Apple Calendar, Outlook.
 */
export function generateIcsCalendar(timetable: TimetableResult): string {
  const now = new Date();
  const timeStamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  // Map day name to offset from current week's Monday
  const dayOffsets: Record<string, number> = {
    Monday: 0,
    Tuesday: 1,
    Wednesday: 2,
    Thursday: 3,
    Friday: 4,
    Saturday: 5,
    Sunday: 6,
  };

  // Find Monday of current week
  const currentDayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday
  const diffToMonday = (currentDayOfWeek + 6) % 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const icsLines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AI Student Timetable Generator//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${timetable.title.replace(/[,;]/g, ' ')}`,
    'X-WR-TIMEZONE:UTC',
  ];

  timetable.slots.forEach((slot: TimetableSlot, index: number) => {
    const dayOffset = dayOffsets[slot.day] ?? 0;
    const eventDate = new Date(monday);
    eventDate.setDate(monday.getDate() + dayOffset);

    const [startHour, startMinute] = slot.startTime.split(':').map(Number);
    const [endHour, endMinute] = slot.endTime.split(':').map(Number);

    const startDate = new Date(eventDate);
    startDate.setHours(startHour, startMinute, 0, 0);

    const endDate = new Date(eventDate);
    endDate.setHours(endHour, endMinute, 0, 0);

    const formatIcsDate = (d: Date) => {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    };

    const uid = `slot-${index}-${startDate.getTime()}@aitimetable.local`;
    const summary = slot.courseCode ? `[${slot.courseCode}] ${slot.title}` : slot.title;
    const description = [
      slot.notesOrAdvice ? `Study Strategy: ${slot.notesOrAdvice}` : '',
      `Category: ${slot.category}`,
      slot.roomOrLocation ? `Location: ${slot.roomOrLocation}` : '',
    ].filter(Boolean).join('\\n');

    icsLines.push('BEGIN:VEVENT');
    icsLines.push(`UID:${uid}`);
    icsLines.push(`DTSTAMP:${timeStamp}`);
    icsLines.push(`DTSTART:${formatIcsDate(startDate)}`);
    icsLines.push(`DTEND:${formatIcsDate(endDate)}`);
    icsLines.push(`SUMMARY:${summary.replace(/[,;]/g, ' ')}`);
    if (description) {
      icsLines.push(`DESCRIPTION:${description.replace(/[,;]/g, ' ')}`);
    }
    if (slot.roomOrLocation) {
      icsLines.push(`LOCATION:${slot.roomOrLocation.replace(/[,;]/g, ' ')}`);
    }
    // Repeat weekly for the semester
    icsLines.push('RRULE:FREQ=WEEKLY;COUNT=16');
    icsLines.push('STATUS:CONFIRMED');
    icsLines.push('END:VEVENT');
  });

  icsLines.push('END:VCALENDAR');
  return icsLines.join('\r\n');
}

export function downloadCalendarFile(timetable: TimetableResult) {
  const icsData = generateIcsCalendar(timetable);
  const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${timetable.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_schedule.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
