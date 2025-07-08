export function generateMeetLink(): string { 
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'; 
    let code = ''; 
    for (let i = 0; i < 10; i++) { 
        code += chars[Math.floor(Math.random() * chars.length)]; 
    } 
    return `https://meet.google.com/neh-rdtw-qhy`; 
}