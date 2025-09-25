import { Injectable } from '@angular/core';
import { EventServiceProxy, ConvertToIANATimezoneInput, ConvertToIANATimezoneOutput } from '@shared/service-proxies/service-proxies';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class TimezoneConversionService {
    private timezoneCache: Map<string, string> = new Map<string, string>();
    
    constructor(private _eventService: EventServiceProxy) {
        // Pre-populate cache with common conversions to reduce API calls
        this.initializeCommonTimezones();
    }
    
    private initializeCommonTimezones(): void {
        // Common US timezones
        this.timezoneCache.set('Eastern Standard Time', 'America/New_York');
        this.timezoneCache.set('Central Standard Time', 'America/Chicago');
        this.timezoneCache.set('Mountain Standard Time', 'America/Denver');
        this.timezoneCache.set('Pacific Standard Time', 'America/Los_Angeles');
        this.timezoneCache.set('Alaskan Standard Time', 'America/Anchorage');
        this.timezoneCache.set('Hawaiian Standard Time', 'Pacific/Honolulu');
        
        // Other common timezones
        this.timezoneCache.set('UTC', 'Etc/UTC');
        this.timezoneCache.set('GMT Standard Time', 'Europe/London');
        this.timezoneCache.set('W. Europe Standard Time', 'Europe/Berlin');
        this.timezoneCache.set('Romance Standard Time', 'Europe/Paris');
        this.timezoneCache.set('Tokyo Standard Time', 'Asia/Tokyo');
        this.timezoneCache.set('AUS Eastern Standard Time', 'Australia/Sydney');
    }
    
    convertToIANA(windowsTimezoneId: string): Observable<string> {
        // Check cache first
        if (this.timezoneCache.has(windowsTimezoneId)) {
            return of(this.timezoneCache.get(windowsTimezoneId)!);
        }
        
        // If not in cache, call the API
        const input = new ConvertToIANATimezoneInput();
        input.windowsTimezoneId = windowsTimezoneId;
        
        return this._eventService.convertToIANATimezone(input).pipe(
            tap((result: ConvertToIANATimezoneOutput) => {
                if (result.success && result.ianaTimezoneId) {
                    // Cache the result
                    this.timezoneCache.set(windowsTimezoneId, result.ianaTimezoneId);
                }
            }),
            map((result: ConvertToIANATimezoneOutput) => {
                if (result.success && result.ianaTimezoneId) {
                    return result.ianaTimezoneId;
                } else {
                    console.error('Failed to convert timezone:', result.errorMessage);
                    // Return the Windows timezone as fallback (will likely fail with moment.tz)
                    return windowsTimezoneId;
                }
            })
        );
    }
    
    // Synchronous version that returns cached value or null
    getCachedIANA(windowsTimezoneId: string): string | null {
        return this.timezoneCache.get(windowsTimezoneId) || null;
    }
    
    // Pre-load a timezone conversion
    preloadTimezone(windowsTimezoneId: string): Observable<string> {
        return this.convertToIANA(windowsTimezoneId);
    }
    
    // Clear the cache if needed
    clearCache(): void {
        this.timezoneCache.clear();
        this.initializeCommonTimezones();
    }
}