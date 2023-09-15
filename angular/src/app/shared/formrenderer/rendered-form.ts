import { FormGroup, FormControl, FormArray } from '@angular/forms';
import { LayoutDto, ColorsDto, VerbiageDto, ContentPlaceholderDto, FormForRenderDto, EventSettingsDto, FormAnalyticsSettings, ActionOnMaximumReached, PricingPeriodPricesDisplayDto, ExhibitingCompanyDetailsDto, FormPaymentSettings, ProductSaleEditDto } from '@shared/service-proxies/service-proxies';
import { RenderedStep } from '@app/shared/formrenderer/controls/rendered-step';
import { VisibleFormControl } from '@app/shared/formrenderer/controls/visible-form-control';
import * as _ from 'lodash';
import { IFormField } from '@app/shared/formrenderer/controls/IFormField';

// This class is responsible for the data-model backing the form.  Do not pollute this with other things.

export class RenderedForm {
    //form controls
    private stepsControl: FormArray;
    get steps(): RenderedStep[] { return this.stepsControl.controls as RenderedStep[]; }
    get allFields(): VisibleFormControl[] {
        return _.flatMap(this.steps, s => _.flatMap(s.fields, f => getFieldsRecursive(f))) as VisibleFormControl[];
        function getFieldsRecursive(field: IFormField): IFormField[] {
            //base case
            let fields = [];
            if (field) {
                fields = fields.concat(field);
            }
            //recursive case
            if (field.children) {
                fields = fields.concat(_.flatMap(field.children, c => getFieldsRecursive(c)));
            }

            return fields;
        }
    }

    summaryPageForm = new FormGroup({
        groupReceiptEmailAddress: new FormControl(),
    });
    get groupReceiptEmailAddress(): FormControl { return this.summaryPageForm.get('groupReceiptEmailAddress') as FormControl; }

    purchaseOrderNumber = new FormControl();

    active = false;

    //other entities for convenience
    eventId = 0;
    eventName = '';
    formId = '';
    formName = '';
    formDescription = '';

    exhibitingCompany: ExhibitingCompanyDetailsDto;

    products = new Array<RenderedProduct>();

    settings = new EventSettingsDto();
    analyticsSettings = new FormAnalyticsSettings();
    paymentSettings = new FormPaymentSettings();
    gleaninEventToken = '';
    stripeApplicationFee = 0;
    stripeApplicationFeePercentage = 0;
    stripeApplicationFeeLabel = '';

    layout = new LayoutDto();
    colors = new ColorsDto();
    verbiage = new VerbiageDto();
    content = new ContentPlaceholderDto();

    buttonStylePrimary;
    buttonStyleOutline;

    //convenience methods
    product(id: string): RenderedProduct { return this.products.find(p => p.id === id); }
    productForField(field: IFormField): RenderedProduct {
        return this.product(field.description.packageId || field.description.selectionId);
    }
    isPackage(sale: ProductSaleEditDto): boolean {
        return this.products.find(p => p.id === sale.productId).isPackage;
    }

    //abstract control methods on top of the whole form

    getRawValue(): any {
        return this.stepsControl.getRawValue();
    }

    //Reset the form to original values (Eg for multireg)
    resetForm(value?: any) { //todo reset with value
        this.stepsControl.reset(value);
        this.summaryPageForm.reset();
    }

    constructor(steps: RenderedStep[], form: FormForRenderDto,
        exhibitingCompany: ExhibitingCompanyDetailsDto = null) { //only aggregate-roots allowed here in constructor
        this.stepsControl = new FormArray(steps, undefined, undefined);

        this.active = form.active;
        
        this.eventId = form.eventId;
        this.eventName = form.eventName;
        this.formId = form.formId;
        this.formName = form.formName;
        this.formDescription = form.formDescription;

        this.exhibitingCompany = exhibitingCompany;

        form.products.forEach(p => this.products.push(new RenderedProduct({
            id: p.id,
            isPackage: p.isPackage,
            usePricingPeriods: p.usePricingPeriods,
            currentPrice: p.currentPrice,
            pricingPeriodPrices: p.pricingPeriodPrices,
            currentPricingPeriodPrice: p.currentPricingPeriodPrice,
            zeroPriceDisplayText: p.zeroPriceDisplayText,
            discountAmount: undefined,
            inventoryId: p.inventoryId,
            quantityPerPersonAllowed: p.quantityPerPersonAllowed,
            capacityAvailable: p.capacityAvailable,
            actionOnMaximumCapacityReached: p.actionOnMaximumCapacityReached,
        })));

        this.settings = form.settings;
        this.analyticsSettings = form.analyticsSettings;
        this.paymentSettings = form.paymentSettings;
        this.gleaninEventToken = form.gleaninEventToken;
        this.stripeApplicationFee = form.stripeApplicationFee;
        this.stripeApplicationFeePercentage = form.stripeApplicationFeePercentage;
        this.stripeApplicationFeeLabel = form.stripeApplicationFeeLabel;

        this.layout = form.definition.layout;
        this.colors = form.definition.colors;
        this.verbiage = form.definition.verbiage;
        this.content = form.definition.content;

        this.buttonStylePrimary = {
            'background-color': form.definition.colors.primary,
            'border-color': form.definition.colors.primary,
            'color': '#FFF'
        };
        this.buttonStyleOutline = {
            'background': '0 0',
            'border-color': form.definition.colors.primary,
            'color': form.definition.colors.primary
        };
    }

}

// We are doing this to have more flexibility in data binding to products.
//  Eg for exhibitor allotments, we manipulate the currentPrice, etc.
export class RenderedProduct {
    id!: string;
    isPackage: boolean;
    //pricing
    usePricingPeriods!: boolean | undefined;
    currentPrice!: number;
    pricingPeriodPrices!: PricingPeriodPricesDisplayDto[] | undefined;
    currentPricingPeriodPrice: PricingPeriodPricesDisplayDto | undefined;
    zeroPriceDisplayText!: string;
    discountAmount: number | null;
    //inventory
    inventoryId!: string;
    fromServer: {
        quantityPerPersonAllowed: number | undefined,
        capacityAvailable: number | undefined
    };
    actionOnMaximumCapacityReached: ActionOnMaximumReached | undefined;
    capacityAvailable!: number | undefined;
    inventoryRuleUsed?: boolean | undefined;
    waitlistEnabled?: boolean | undefined;

    constructor(data: IRenderedProductConstructor) {
        this.id = data.id;
        this.isPackage = data.isPackage;
        this.usePricingPeriods = data.usePricingPeriods;
        this.currentPrice = data.currentPrice;
        this.pricingPeriodPrices = data.pricingPeriodPrices;
        this.currentPricingPeriodPrice = data.currentPricingPeriodPrice;
        this.zeroPriceDisplayText = data.zeroPriceDisplayText;
        this.discountAmount = data.discountAmount;

        this.inventoryId = data.inventoryId;
        this.fromServer = {
            quantityPerPersonAllowed: data.quantityPerPersonAllowed,
            capacityAvailable: data.capacityAvailable
        };
        this.actionOnMaximumCapacityReached = data.actionOnMaximumCapacityReached;
        this.capacityAvailable = data.capacityAvailable;
    }

    get quantityPerPersonAllowed() {
        return Number.isInteger(this.capacityAvailable) ?
            Math.min(this.fromServer.quantityPerPersonAllowed, this.capacityAvailable) :
            this.fromServer.quantityPerPersonAllowed;
    }
    get soldOut() { return this.quantityPerPersonAllowed <= 0; }
}

interface IRenderedProductConstructor {
    id: string;
    isPackage: boolean;
    //pricing
    usePricingPeriods: boolean | undefined;
    currentPrice: number;
    pricingPeriodPrices: PricingPeriodPricesDisplayDto[] | undefined;
    currentPricingPeriodPrice: PricingPeriodPricesDisplayDto | undefined;
    zeroPriceDisplayText: string;
    discountAmount: number | null;
    //inventory
    inventoryId: string;
    quantityPerPersonAllowed: number | undefined;
    capacityAvailable: number | undefined;
    actionOnMaximumCapacityReached: ActionOnMaximumReached | undefined;
}
