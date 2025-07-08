import dayjs from 'dayjs';

export function parseTimeSlot(slot: string, date: string): Date { 
    return dayjs(`${date}T${slot}:00`).toDate(); 
}

export function isSlotAvailable(startTime: Date, bookings: Date[]): boolean { 
    return !bookings.some(b => b.getTime() === startTime.getTime()); 
}
