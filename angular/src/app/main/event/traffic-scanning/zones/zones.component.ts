import { Component, Injector, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ZoneDefinitionDto, ZoneDto, GrantDto, DenyDto, ZoneServiceProxy, ProductDisplayDto, ProductListDto, EnumZoneType } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { DateTime } from 'luxon';
import { v4 as uuidv4 } from 'uuid';

@Component({
    selector: 'app-zones',
    templateUrl: './zones.component.html',
    styleUrls: ['./zones.component.css'],
    animations: [appModuleAnimation()]
})
export class ZonesComponent extends AppComponentBase implements OnInit {
    isLoading = false;
    zoneForm: FormGroup;
    zoneDefinition: ZoneDefinitionDto = new ZoneDefinitionDto();
    editingZoneId: string;
    newDenyCode = '';
    newGrantNumber = '';
    editingGrant: GrantDto = null;
    editingDeny: DenyDto = null;
    moment = moment;
    grantDateEnabled = false;
    denyDateEnabled = false;
    newGrantCode = '';
    isTrafficType = true;
    originalGrantName: string = null;
    
    // Add new properties for form tracking
    initialFormValue: any = null;
    initialGrantValue: any = null;
    initialDenyValue: any = null;
    
    // Add new properties for dropdowns with proper types
    selectedProduct: ProductDisplayDto = null;
    availablePackages: ProductListDto[] = [];
    availableSelections: ProductListDto[] = [];
    editingGrantPackageId: string = null;
    editingGrantSelectionId: string = null;
    editingDenyPackageId: string = null;
    editingDenySelectionId: string = null;
    availableGrantPackages: ProductListDto[] = [];
    availableGrantSelections: ProductListDto[] = [];
    availableDenyPackages: ProductListDto[] = [];
    availableDenySelections: ProductListDto[] = [];
    
    // Add enum for zone types
    zoneTypes = [
        { value: EnumZoneType.Traffic, label: 'Traffic' },
        { value: EnumZoneType.Access, label: 'Access' },
        { value: EnumZoneType.Session, label: 'Session' }
    ];
    EnumZoneType = EnumZoneType; // Make enum available to template
    
    // Add a flag to track form reset
    private isResettingForm = false;
    
    // Add new filter-related properties
    filterText: string = '';
    filterZoneType: EnumZoneType | null = null;
    
    showbarcode = false;
    setupBarcodeZoneId: string = null;
    showLeadRetrieval = false;
    leadRetrievalBarcodeUrl: string = '';
    
    constructor(
        injector: Injector,
        private fb: FormBuilder,
        private _zoneService: ZoneServiceProxy
    ) {
        super(injector);
        this.createForm();  // Create empty form first
    }

    ngOnInit(): void {
        this.loadZones();
        // Also refresh lists when event changes
        if (this.eventDataService) {
            this.eventDataService.$eventChanged.subscribe(() => {
                this.refreshAvailableLists();
            });
        }

        // Set showbarcode based on impersonation conditions
        const abpSession = (abp as any).session;
        this.showbarcode = abpSession.impersonatorTenantId === null && abpSession.impersonatorUserId !== null;
    }

    private createForm(): void {
        this.zoneForm = this.fb.group({
            name: ['', [Validators.required]],
            type: [EnumZoneType.Traffic, [Validators.required]], // Form uses 'type', converted to 'zoneType' when saving
            allowOverride: [false],
            singleGrant: [false],
            productId: [{value: '', disabled: true}],
            packageId: [null],
            selectionId: [null],
            alwaysDenyCodes: [[]],
            alwaysGrantConfirmationNumbers: [[]],
            grants: [[]],
            denies: [[]]
        });

        // Store initial form value
        this.initialFormValue = this.zoneForm.value;

        // Subscribe to type changes to update form visibility
        this.zoneForm.get('type').valueChanges.subscribe((type: EnumZoneType) => {
            // Skip the confirmation if we're resetting the form
            if (this.isResettingForm) {
                this.isTrafficType = type === EnumZoneType.Traffic;
                return;
            }

            if (type === EnumZoneType.Traffic) {
                const hasData = this.hasControlData();
                if (hasData) {
                    this.message.confirm(
                        'Changing to Traffic type will clear all control-specific data. Are you sure you want to continue?',
                        'Confirm Type Change',
                        (result) => {
                            if (result) {
                                this.clearControlFields();
                                this.isTrafficType = true;
                            } else {
                                // Revert back to previous type if user cancels
                                this.zoneForm.patchValue({ type: this.initialFormValue.type }, { emitEvent: false });
                            }
                        }
                    );
                } else {
                    this.clearControlFields();
                    this.isTrafficType = true;
                }
            } else {
                this.isTrafficType = false;
            }
        });

        // Set initial value for isTrafficType
        this.isTrafficType = this.zoneForm.get('type').value === EnumZoneType.Traffic;

        // Subscribe to package changes
        this.zoneForm.get('packageId').valueChanges.subscribe((packageId: string) => {
            if (packageId) {
                const selectedPackage = this.availablePackages.find(p => p.id === packageId);
                if (selectedPackage) {
                    this.zoneForm.patchValue({
                        productId: `(Package) [${selectedPackage.accessCode || ''}] ${selectedPackage.name}`,
                        selectionId: null
                    });
                }
            } else if (!this.zoneForm.get('selectionId').value) {
                this.zoneForm.patchValue({
                    productId: ''
                });
            }
        });

        // Subscribe to selection changes
        this.zoneForm.get('selectionId').valueChanges.subscribe((selectionId: string) => {
            if (selectionId) {
                const selectedSelection = this.availableSelections.find(s => s.id === selectionId);
                if (selectedSelection) {
                    this.zoneForm.patchValue({
                        productId: `(Service) [${selectedSelection.accessCode || ''}] ${selectedSelection.name}`,
                        packageId: null
                    });
                }
            } else if (!this.zoneForm.get('packageId').value) {
                this.zoneForm.patchValue({
                    productId: ''
                });
            }
        });

        // Initialize available lists if event exists
        if (this.event) {
            this.refreshAvailableLists();
        }
    }

    private loadZones(): void {
        if (this.event && this.event.id) {
            this.isLoading = true;
            this._zoneService.getEventZones(this.event.id.toString()).subscribe(
                result => {
                    this.zoneDefinition = ZoneDefinitionDto.fromJS(result);
                    if (!this.zoneDefinition.zones) {
                        this.zoneDefinition.zones = [];
                    }
                    this.refreshAvailableLists();
                },
                error => {
                    this.message.error('Failed to load zones');
                    console.error('Error loading zones:', error);
                }
            ).add(() => {
                this.isLoading = false;
            });
        }
    }

    private refreshAvailableLists(): void {
        if (!this.event) return;

        const denyCodes = this.zoneForm.get('alwaysDenyCodes').value || [];
        const grantCodes = this.zoneForm.get('alwaysGrantConfirmationNumbers').value || [];
        const grantRuleCodes = (this.zoneForm.get('grants').value || [])
            .reduce((codes, grant) => {
                if (grant && grant.codes) {
                    return [...codes, ...grant.codes];
                }
                return codes;
            }, []);
        const denyRuleCodes = (this.zoneForm.get('denies').value || [])
            .reduce((codes, deny) => {
                if (deny && deny.codes) {
                    return [...codes, ...deny.codes];
                }
                return codes;
            }, []);

        const usedCodes = [...denyCodes, ...grantCodes, ...grantRuleCodes, ...denyRuleCodes];

        // Filter packages and selections that aren't already used
        this.availablePackages = this.event.packages ? this.event.packages.filter(p => 
            p.accessCode && !usedCodes.includes(p.accessCode)) : [];
        this.availableSelections = this.event.selections ? this.event.selections.filter(s => 
            s.accessCode && !usedCodes.includes(s.accessCode)) : [];
    }

    editZone(zone: ZoneDto): void {
        if (!zone) return;

        this.editingZoneId = zone.name;
        
        this.zoneForm.patchValue({
            name: zone.name || '',
            type: zone.zoneType || EnumZoneType.Traffic,
            allowOverride: zone.allowOverride || false,
            singleGrant: zone.singleGrant || false,
            productId: this.getProductDisplayName(zone.productId),
            packageId: zone.packageId || null,
            selectionId: zone.selectionId || null,
            alwaysDenyCodes: zone.alwaysDenyCodes || [],
            alwaysGrantConfirmationNumbers: zone.alwaysGrantConfirmationNumbers || [],
            grants: zone.grants || [],
            denies: zone.denies || []
        });

        // Store initial form value after setting it
        this.initialFormValue = this.zoneForm.value;

        // Set isTrafficType based on the zone type
        this.isTrafficType = (zone.zoneType || EnumZoneType.Traffic) === EnumZoneType.Traffic;

        this.refreshAvailableLists();
    }

    isFormDirty(): boolean {
        return JSON.stringify(this.zoneForm.value) !== JSON.stringify(this.initialFormValue);
    }

    isGrantDirty(): boolean {
        if (!this.editingGrant || !this.initialGrantValue) return false;
        return JSON.stringify(this.editingGrant) !== JSON.stringify(this.initialGrantValue);
    }

    isDenyDirty(): boolean {
        if (!this.editingDeny || !this.initialDenyValue) return false;
        return JSON.stringify(this.editingDeny) !== JSON.stringify(this.initialDenyValue);
    }

    cancelEdit(): void {
        if (this.isFormDirty()) {
            this.message.confirm(
                'Are you sure you want to cancel? Any unsaved changes will be lost.',
                'Confirm Cancel',
                (result) => {
                    if (result) {
                        this.editingZoneId = undefined;
                        this.createForm();
                        this.refreshAvailableLists();
                    }
                }
            );
        } else {
            this.editingZoneId = undefined;
            this.createForm();
            this.refreshAvailableLists();
        }
    }

    save(): void {
        if (this.zoneForm.valid) {
            // Set busy state
            abp.ui.setBusy();

            const formValue = this.zoneForm.getRawValue();
            const zoneData = {
                name: formValue.name,
                zoneType: formValue.type,
                allowOverride: formValue.allowOverride || false,
                singleGrant: formValue.singleGrant || false,
                productId: formValue.productId || '',
                packageId: formValue.packageId || '',
                selectionId: formValue.selectionId || '',
                alwaysDenyCodes: formValue.alwaysDenyCodes || [],
                alwaysGrantConfirmationNumbers: formValue.alwaysGrantConfirmationNumbers || [],
                grants: formValue.grants || [],
                denies: formValue.denies || []
            };
            
            if (this.editingZoneId) {
                // Update existing zone
                const index = this.zoneDefinition.zones.findIndex(z => z.name === this.editingZoneId);
                if (index !== -1) {
                    this.zoneDefinition.zones[index] = ZoneDto.fromJS(zoneData);
                }
            } else {
                // Add new zone
                if (!this.zoneDefinition.zones) {
                    this.zoneDefinition.zones = [];
                }
                this.zoneDefinition.zones.push(ZoneDto.fromJS(zoneData));
            }

            // Create a new zone definition that preserves the existing ID, eventId, tenantId and other properties
            const updatedZoneDefinition = new ZoneDefinitionDto();
            updatedZoneDefinition.init({
                ...this.zoneDefinition,
                id: this.zoneDefinition.id,
                eventId: this.event.id.toString(),
                tenantId: this.appSession.tenantId.toString(),
                zones: this.zoneDefinition.zones
            });

            // Save to server
            this._zoneService.upsertZoneDataForEvent(updatedZoneDefinition).subscribe(
                () => {
                    // Reset the form first
                    this.editingZoneId = undefined;
                    this.isResettingForm = true;
                    this.zoneForm.patchValue({
                        name: '',
                        type: EnumZoneType.Traffic,
                        allowOverride: false,
                        singleGrant: false,
                        productId: '',
                        packageId: null,
                        selectionId: null,
                        alwaysDenyCodes: [],
                        alwaysGrantConfirmationNumbers: [],
                        grants: [],
                        denies: []
                    }, { emitEvent: false });
                    this.isTrafficType = true;
                    this.isResettingForm = false;
                    this.initialFormValue = this.zoneForm.value;

                    // Now reload the zones
                    this._zoneService.getEventZones(this.event.id.toString()).subscribe(
                        result => {
                            this.zoneDefinition = ZoneDefinitionDto.fromJS(result);
                            if (!this.zoneDefinition.zones) {
                                this.zoneDefinition.zones = [];
                            }
                            this.refreshAvailableLists();
                            this.notify.success(this.l('SavedSuccessfully'));
                        },
                        error => {
                            this.message.error('Failed to reload zones');
                            console.error('Error reloading zones:', error);
                        }
                    ).add(() => {
                        // Clear busy state after everything is done
                        abp.ui.clearBusy();
                    });
                },
                error => {
                    this.message.error('Failed to save zones');
                    console.error('Error saving zones:', error);
                    // Clear busy state on error
                    abp.ui.clearBusy();
                }
            );
        }
    }

    addDenyCode(): void {
        if (this.newDenyCode.trim()) {
            if (this.editingDeny) {
                // Add to deny modal codes
                const currentCodes = this.editingDeny.codes || [];
                if (!currentCodes.includes(this.newDenyCode.trim())) {
                    this.editingDeny.codes = [...currentCodes, this.newDenyCode.trim()];
                }
            } else {
                // Add to always deny codes
                const currentCodes = this.zoneForm.get('alwaysDenyCodes').value || [];
                if (!currentCodes.includes(this.newDenyCode.trim())) {
                    this.zoneForm.patchValue({
                        alwaysDenyCodes: [...currentCodes, this.newDenyCode.trim()],
                        // Clear product selection
                        productId: '',
                        packageId: null,
                        selectionId: null
                    });
                    this.refreshAvailableLists();
                }
            }
            this.newDenyCode = '';
        }
    }

    removeDenyCode(code: string): void {
        if (this.editingDeny) {
            this.editingDeny.codes = this.editingDeny.codes.filter(c => c !== code);
            this.refreshDenyLists();
        } else {
            const currentCodes = this.zoneForm.get('alwaysDenyCodes').value || [];
            this.zoneForm.patchValue({
                alwaysDenyCodes: currentCodes.filter(c => c !== code)
            });
            this.refreshAvailableLists();
        }
    }

    addGrantNumber(): void {
        if (this.newGrantNumber.trim()) {
            const currentNumbers = this.zoneForm.get('alwaysGrantConfirmationNumbers').value || [];
            if (!currentNumbers.includes(this.newGrantNumber.trim())) {
                this.zoneForm.patchValue({
                    alwaysGrantConfirmationNumbers: [...currentNumbers, this.newGrantNumber.trim()]
                });
            }
            this.newGrantNumber = '';
        }
    }

    removeGrantNumber(number: string): void {
        const currentNumbers = this.zoneForm.get('alwaysGrantConfirmationNumbers').value || [];
        this.zoneForm.patchValue({
            alwaysGrantConfirmationNumbers: currentNumbers.filter(n => n !== number)
        });
    }

    addGrant(): void {
        const grants = [...(this.zoneForm.get('grants').value || [])];
        const newGrant = GrantDto.fromJS({
            name: '',
            start: null,
            end: null,
            allowall: false,
            codes: []
        });
        this.grantDateEnabled = false;
        this.editingGrant = newGrant;
        this.initialGrantValue = JSON.parse(JSON.stringify(newGrant));
        this.refreshGrantLists();
    }

    editGrant(grant: GrantDto): void {
        this.editingGrant = GrantDto.fromJS(grant);
        this.originalGrantName = grant.name;
        this.initialGrantValue = JSON.parse(JSON.stringify(this.editingGrant));
        this.grantDateEnabled = !!grant.start && !!grant.end;
        this.refreshGrantLists();
    }

    saveGrant(grant: GrantDto): void {
        if (!grant.name || !grant.name.trim()) {
            this.message.warn('Name is required');
            return;
        }
        
        const grants = [...(this.zoneForm.get('grants').value || [])];
        const existingIndex = grants.findIndex(g => g.name === (this.originalGrantName || grant.name));
        
        if (existingIndex !== -1) {
            grants[existingIndex] = grant;
        } else {
            grants.push(grant);
        }
        
        this.zoneForm.patchValue({ grants });
        this.editingGrant = null;
        this.originalGrantName = null;
        this.refreshAvailableLists();
    }

    formatTimeForInput(dateTime: DateTime): string {
        if (!dateTime || !dateTime.isValid) {
            return '';
        }
        return dateTime.toFormat('HH:mm');
    }

    updateGrantStartTime(timeString: string): void {
        if (this.editingGrant.start) {
            const [hours, minutes] = timeString.split(':').map(Number);
            this.editingGrant.start = this.editingGrant.start.set({ hour: hours, minute: minutes });
        }
    }

    updateGrantEndTime(timeString: string): void {
        if (this.editingGrant.end) {
            const [hours, minutes] = timeString.split(':').map(Number);
            this.editingGrant.end = this.editingGrant.end.set({ hour: hours, minute: minutes });
        }
    }

    updateDenyStartTime(timeString: string): void {
        if (this.editingDeny.start) {
            const [hours, minutes] = timeString.split(':').map(Number);
            this.editingDeny.start = this.editingDeny.start.set({ hour: hours, minute: minutes });
        }
    }

    updateDenyEndTime(timeString: string): void {
        if (this.editingDeny.end) {
            const [hours, minutes] = timeString.split(':').map(Number);
            this.editingDeny.end = this.editingDeny.end.set({ hour: hours, minute: minutes });
        }
    }

    toggleGrantDates(enabled: boolean): void {
        if (enabled) {
            const now = DateTime.fromJSDate(moment().toDate());
            // Only set the time part
            this.editingGrant.start = now;
            this.editingGrant.end = now;
        } else {
            this.editingGrant.start = undefined;
            this.editingGrant.end = undefined;
        }
        this.grantDateEnabled = enabled;
    }

    removeGrant(grant: GrantDto): void {
        const grants = this.zoneForm.get('grants').value || [];
        this.zoneForm.patchValue({
            grants: grants.filter(g => g.name !== grant.name)
        });
        this.refreshAvailableLists();
    }

    addDeny(): void {
        const denies = [...(this.zoneForm.get('denies').value || [])];
        const newDeny = DenyDto.fromJS({
            name: '',
            start: null,
            end: null,
            denyall: false,
            codes: []
        });
        this.denyDateEnabled = false;
        this.editingDeny = newDeny;
        this.initialDenyValue = JSON.parse(JSON.stringify(newDeny));
        this.refreshDenyLists();
    }

    saveDeny(deny: DenyDto): void {
        if (!deny.name || !deny.name.trim()) {
            this.message.warn('Name is required');
            return;
        }

        const denies = [...(this.zoneForm.get('denies').value || [])];
        const existingIndex = denies.findIndex(d => d.name === deny.name);
        
        if (existingIndex !== -1) {
            denies[existingIndex] = deny;
        } else {
            denies.push(deny);
        }
        
        this.zoneForm.patchValue({ denies });
        this.editingDeny = null;
        this.refreshAvailableLists();
    }

    editDeny(deny: DenyDto): void {
        this.editingDeny = DenyDto.fromJS(deny);
        this.initialDenyValue = JSON.parse(JSON.stringify(this.editingDeny));
        this.denyDateEnabled = !!deny.start && !!deny.end;
        this.refreshDenyLists();
    }

    toggleDenyDates(enabled: boolean): void {
        if (enabled) {
            const now = DateTime.fromJSDate(moment().toDate());
            // Only set the time part
            this.editingDeny.start = now;
            this.editingDeny.end = now;
        } else {
            this.editingDeny.start = undefined;
            this.editingDeny.end = undefined;
        }
        this.denyDateEnabled = enabled;
    }

    removeDeny(deny: DenyDto): void {
        const denies = this.zoneForm.get('denies').value || [];
        this.zoneForm.patchValue({
            denies: denies.filter(d => d.name !== deny.name)
        });
        this.refreshAvailableLists();
    }

    handleGrantCodesChange(value: string): void {
        if (this.editingGrant) {
            this.editingGrant.codes = value.split('\n').filter(code => code.trim());
        }
    }

    handleDenyCodesChange(value: string): void {
        if (this.editingDeny) {
            this.editingDeny.codes = value.split('\n').filter(code => code.trim());
        }
    }

    getGrantCodes(): string {
        if (!this.editingGrant || !this.editingGrant.codes) {
            return '';
        }
        return this.editingGrant.codes.join('\n');
    }

    getDenyCodes(): string {
        if (!this.editingDeny || !this.editingDeny.codes) {
            return '';
        }
        return this.editingDeny.codes.join('\n');
    }

    addGrantCode(): void {
        if (this.newGrantCode.trim() && this.editingGrant) {
            const currentCodes = this.editingGrant.codes || [];
            if (!currentCodes.includes(this.newGrantCode.trim())) {
                this.editingGrant.codes = [...currentCodes, this.newGrantCode.trim()];
            }
            this.newGrantCode = '';
        }
    }

    removeGrantCode(code: string): void {
        if (this.editingGrant) {
            this.editingGrant.codes = this.editingGrant.codes.filter(c => c !== code);
            this.refreshGrantLists();
        }
    }

    private getSelectedItem(): ProductListDto | null {
        const packageId = this.zoneForm.get('packageId').value;
        const selectionId = this.zoneForm.get('selectionId').value;

        if (packageId) {
            return this.availablePackages.find(p => p.id === packageId);
        }
        if (selectionId) {
            return this.availableSelections.find(s => s.id === selectionId);
        }
        return null;
    }

    addToAlwaysDeny(): void {
        const selectedItem = this.getSelectedItem();
        if (selectedItem && selectedItem.accessCode) {
            const currentCodes = this.zoneForm.get('alwaysDenyCodes').value || [];
            if (!currentCodes.includes(selectedItem.accessCode)) {
                this.zoneForm.patchValue({
                    alwaysDenyCodes: [...currentCodes, selectedItem.accessCode],
                    productId: '',
                    packageId: null,
                    selectionId: null
                });
                this.refreshAvailableLists();
            }
        }
    }

    addToDeny(): void {
        const selectedItem = this.getSelectedItem();
        if (selectedItem && selectedItem.accessCode) {
            const denies = this.zoneForm.get('denies').value || [];
            const newDeny = DenyDto.fromJS({
                name: selectedItem.name,
                start: null,
                end: null,
                denyall: false,
                codes: [selectedItem.accessCode]
            });
            this.zoneForm.patchValue({
                denies: [...denies, newDeny],
                productId: '',
                packageId: null,
                selectionId: null
            });
            this.refreshAvailableLists();
        }
    }

    addToGrant(): void {
        const selectedItem = this.getSelectedItem();
        if (selectedItem && selectedItem.accessCode) {
            const grants = this.zoneForm.get('grants').value || [];
            const newGrant = GrantDto.fromJS({
                name: selectedItem.name,
                start: null,
                end: null,
                allowall: false,
                codes: [selectedItem.accessCode]
            });
            this.zoneForm.patchValue({
                grants: [...grants, newGrant],
                productId: '',
                packageId: null,
                selectionId: null
            });
            this.refreshAvailableLists();
        }
    }

    private refreshGrantLists(): void {
        if (!this.event) return;

        const denyCodes = this.zoneForm.get('alwaysDenyCodes').value || [];
        const currentGrantCodes = this.editingGrant ? this.editingGrant.codes || [] : [];

        // Filter out items that are in always deny or already in this grant's codes
        this.availableGrantPackages = (this.event.packages || []).filter(p => 
            p.accessCode && 
            !denyCodes.includes(p.accessCode) &&
            !currentGrantCodes.includes(p.accessCode));

        this.availableGrantSelections = (this.event.selections || []).filter(s => 
            s.accessCode && 
            !denyCodes.includes(s.accessCode) &&
            !currentGrantCodes.includes(s.accessCode));

        this.editingGrantPackageId = null;
        this.editingGrantSelectionId = null;
    }

    private refreshDenyLists(): void {
        if (!this.event) return;

        const denyCodes = this.zoneForm.get('alwaysDenyCodes').value || [];
        const currentDenyCodes = this.editingDeny ? this.editingDeny.codes || [] : [];

        // Filter out items that are in always deny or already in this deny's codes
        this.availableDenyPackages = (this.event.packages || []).filter(p => 
            p.accessCode && 
            !denyCodes.includes(p.accessCode) &&
            !currentDenyCodes.includes(p.accessCode));

        this.availableDenySelections = (this.event.selections || []).filter(s => 
            s.accessCode && 
            !denyCodes.includes(s.accessCode) &&
            !currentDenyCodes.includes(s.accessCode));

        this.editingDenyPackageId = null;
        this.editingDenySelectionId = null;
    }

    onGrantPackageChange(packageId: string): void {
        if (packageId && this.editingGrant) {
            const selectedPackage = this.availableGrantPackages.find(p => p.id === packageId);
            if (selectedPackage && selectedPackage.accessCode) {
                this.editingGrant.codes = [...(this.editingGrant.codes || []), selectedPackage.accessCode];
                this.refreshGrantLists();
            }
        }
    }

    onGrantSelectionChange(selectionId: string): void {
        if (selectionId && this.editingGrant) {
            const selectedSelection = this.availableGrantSelections.find(s => s.id === selectionId);
            if (selectedSelection && selectedSelection.accessCode) {
                this.editingGrant.codes = [...(this.editingGrant.codes || []), selectedSelection.accessCode];
                this.refreshGrantLists();
            }
        }
    }

    onDenyPackageChange(packageId: string): void {
        if (packageId && this.editingDeny) {
            const selectedPackage = this.availableDenyPackages.find(p => p.id === packageId);
            if (selectedPackage && selectedPackage.accessCode) {
                this.editingDeny.codes = [...(this.editingDeny.codes || []), selectedPackage.accessCode];
                this.refreshDenyLists();
            }
        }
    }

    onDenySelectionChange(selectionId: string): void {
        if (selectionId && this.editingDeny) {
            const selectedSelection = this.availableDenySelections.find(s => s.id === selectionId);
            if (selectedSelection && selectedSelection.accessCode) {
                this.editingDeny.codes = [...(this.editingDeny.codes || []), selectedSelection.accessCode];
                this.refreshDenyLists();
            }
        }
    }

    private getProductDisplayName(productId: string): string {
        if (!productId || !this.event) return '';

        const foundPackage = this.event.packages ? this.event.packages.find(p => p.id === productId) : null;
        if (foundPackage) {
            return `(Package) [${foundPackage.accessCode || ''}] ${foundPackage.name}`;
        }

        const foundSelection = this.event.selections ? this.event.selections.find(s => s.id === productId) : null;
        if (foundSelection) {
            return `(Service) [${foundSelection.accessCode || ''}] ${foundSelection.name}`;
        }

        return '';
    }

    getProductNameForAccessCode(accessCode: string): string {
        if (!accessCode || !this.event) return '';

        const foundPackage = this.event.packages ? this.event.packages.find(p => p.accessCode === accessCode) : null;
        if (foundPackage) {
            return `(Package) [${accessCode}] ${foundPackage.name}`;
        }

        const foundSelection = this.event.selections ? this.event.selections.find(s => s.accessCode === accessCode) : null;
        if (foundSelection) {
            return `(Service) [${accessCode}] ${foundSelection.name}`;
        }

        return '';
    }

    closeGrantModal(): void {
        if (this.isGrantDirty()) {
            this.message.confirm(
                'Are you sure you want to cancel? Any unsaved changes will be lost.',
                'Confirm Cancel',
                (result) => {
                    if (result) {
                        this.editingGrant = null;
                        this.initialGrantValue = null;
                    }
                }
            );
        } else {
            this.editingGrant = null;
            this.initialGrantValue = null;
        }
    }

    closeDenyModal(): void {
        if (this.isDenyDirty()) {
            this.message.confirm(
                'Are you sure you want to cancel? Any unsaved changes will be lost.',
                'Confirm Cancel',
                (result) => {
                    if (result) {
                        this.editingDeny = null;
                        this.initialDenyValue = null;
                    }
                }
            );
        } else {
            this.editingDeny = null;
            this.initialDenyValue = null;
        }
    }

    getZoneTypeLabel(type: EnumZoneType): string {
        const zoneType = this.zoneTypes.find(t => t.value === type);
        return zoneType ? zoneType.label : '';
    }

    isNotTrafficType(type: EnumZoneType): boolean {
        //console.log("type", type, Number(type), EnumZoneType.Traffic, Number(EnumZoneType.Traffic), Number(type) !== EnumZoneType.Traffic, Number(type) !== Number(EnumZoneType.Traffic));
        return type !== undefined && Number(type) !== Number(EnumZoneType.Traffic);
    }

    private hasControlData(): boolean {
        const formValue = this.zoneForm.getRawValue();
        return !!(
            formValue.allowOverride ||
            formValue.packageId ||
            formValue.selectionId ||
            (formValue.alwaysDenyCodes && formValue.alwaysDenyCodes.length > 0) ||
            (formValue.alwaysGrantConfirmationNumbers && formValue.alwaysGrantConfirmationNumbers.length > 0) ||
            (formValue.grants && formValue.grants.length > 0) ||
            (formValue.denies && formValue.denies.length > 0)
        );
    }

    private clearControlFields(): void {
        this.zoneForm.patchValue({
            allowOverride: false,
            productId: '',
            packageId: null,
            selectionId: null,
            alwaysDenyCodes: [],
            alwaysGrantConfirmationNumbers: [],
            grants: [],
            denies: []
        });
    }

    onGrantAllowAllChange(checked: boolean): void {
        if (checked) {
            // Clear any existing codes
            this.editingGrant.codes = [];
            this.editingGrantPackageId = null;
            this.editingGrantSelectionId = null;
        }
    }

    onDenyAllChange(checked: boolean): void {
        if (checked) {
            // Clear any existing codes
            this.editingDeny.codes = [];
            this.editingDenyPackageId = null;
            this.editingDenySelectionId = null;
        }
    }

    // Add new getter for filtered zones
    get filteredZones(): ZoneDto[] {
        if (!this.zoneDefinition || !this.zoneDefinition.zones) {
            return [];
        }

        return this.zoneDefinition.zones.filter(zone => {
            const matchesText = !this.filterText || 
                zone.name.toLowerCase().includes(this.filterText.toLowerCase());
            const matchesType = this.filterZoneType === null || 
                zone.zoneType === this.filterZoneType;
            
            return matchesText && matchesType;
        });
    }

    // Add clear filters method
    clearFilters(): void {
        this.filterText = '';
        this.filterZoneType = null;
    }

    // Add new method to get barcode URL
    getBarcodeUrl(zone: ZoneDto): string {
        if (!zone || !this.event) return '';

        let mode: string;
        switch (zone.zoneType) {
            case EnumZoneType.Traffic:
                mode = 'ZTraffic';
                break;
            case EnumZoneType.Access:
                mode = 'ZAccess';
                break;
            case EnumZoneType.Session:
                mode = 'ZSession';
                break;
            default:
                return '';
        }

        const barcodeData = `${mode}~${this.appSession.tenantId}~${this.event.id}~${zone.id}~`;
        return `https://barcode.customreg.net/QR.aspx?ECL=H&X=0.2&TM=1&LM=1&Barcode={${barcodeData}}`;
    }

    getLeadRetrievalBarcodeUrl(): string {
        if (!this.event) return '';
        
        // Return cached URL if it exists
        if (this.leadRetrievalBarcodeUrl) {
            return this.leadRetrievalBarcodeUrl;
        }
        
        // Generate new URL only when first requested
        this.generateNewLeadRetrievalBarcode();
        return this.leadRetrievalBarcodeUrl;
    }

    generateNewLeadRetrievalBarcode(): void {
        if (!this.event) return;

        let mode: string;
        mode = "ZLeadRetrieval";
        let randomId: string;
        // get a random GUID
        randomId = uuidv4();
        const barcodeData = `${mode}~${this.appSession.tenantId}~${this.event.id}~${randomId}~`;
        this.leadRetrievalBarcodeUrl = `https://barcode.customreg.net/QR.aspx?ECL=H&X=0.2&TM=1&LM=1&Barcode={${barcodeData}}`;
    }

    toggleSetupBarcode(zoneId: string): void {
        // If clicking the same zone, just toggle it off
        if (this.setupBarcodeZoneId === zoneId) {
            this.setupBarcodeZoneId = null;
            return;
        }
        
        // Hide lead retrieval if showing a zone barcode
        this.showLeadRetrieval = false;
        this.setupBarcodeZoneId = zoneId;
    }

    toggleLeadRetrieval(): void {
        // If turning on lead retrieval, hide any zone barcodes
        if (!this.showLeadRetrieval) {
            this.setupBarcodeZoneId = null;
        } else {
            // If turning off lead retrieval, clear the cached QR code
            this.leadRetrievalBarcodeUrl = '';
        }
        this.showLeadRetrieval = !this.showLeadRetrieval;
    }

    // Check if user has permission to edit zones
    canEditZones(): boolean {
        return this.isGranted('Pages.Tenant.Event.TrafficScanning.Zones.Edit');
    }
    
    // Check if user has permission to create zones
    canCreateZones(): boolean {
        return this.isGranted('Pages.Tenant.Event.TrafficScanning.Zones.Create');
    }
    
    // Check if user can see the zone form (either create new or edit existing)
    canAccessZoneForm(): boolean {
        // Show form if user can create zones OR if they're editing and have edit permission
        return this.canCreateZones() || (this.editingZoneId && this.canEditZones());
    }
    
    // Check if user has permission to delete zones
    canDeleteZones(): boolean {
        return this.isGranted('Pages.Tenant.Event.TrafficScanning.Zones.Delete');
    }
    
    // Delete a zone
    deleteZone(zone: ZoneDto): void {
        if (!zone) return;
        
        this.message.confirm(
            `Are you sure you want to delete the zone "${zone.name}"? This action cannot be undone.`,
            'Confirm Delete Zone',
            (result) => {
                if (result) {
                    // Set busy state
                    abp.ui.setBusy();
                    
                    // Remove zone from the local array
                    const index = this.zoneDefinition.zones.findIndex(z => z.name === zone.name);
                    if (index !== -1) {
                        this.zoneDefinition.zones.splice(index, 1);
                    }
                    
                    // Create updated zone definition
                    const updatedZoneDefinition = new ZoneDefinitionDto();
                    updatedZoneDefinition.init({
                        ...this.zoneDefinition,
                        id: this.zoneDefinition.id,
                        eventId: this.event.id.toString(),
                        tenantId: this.appSession.tenantId.toString(),
                        zones: this.zoneDefinition.zones
                    });
                    
                    // Save to server
                    this._zoneService.upsertZoneDataForEvent(updatedZoneDefinition).subscribe(
                        () => {
                            // Clear form if we were editing the deleted zone
                            if (this.editingZoneId === zone.name) {
                                this.editingZoneId = undefined;
                                this.createForm();
                            }
                            
                            this.notify.success(this.l('DeletedSuccessfully'));
                        },
                        error => {
                            this.message.error('Failed to delete zone');
                            console.error('Error deleting zone:', error);
                        }
                    ).add(() => {
                        // Clear busy state
                        abp.ui.clearBusy();
                    });
                }
            }
        );
    }
     
}