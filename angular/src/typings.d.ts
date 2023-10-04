///<reference path="../node_modules/abp-web-resources/Abp/Framework/scripts/abp.d.ts"/>
///<reference path="../node_modules/abp-web-resources/Abp/Framework/scripts/libs/abp.jquery.d.ts"/>
///<reference path="../node_modules/abp-web-resources/Abp/Framework/scripts/libs/abp.signalr.d.ts"/>

// Typings reference file, see links for more information
// https://github.com/typings/typings
// https://www.typescriptlang.org/docs/handbook/writing-declaration-files.html

declare let System: any;

declare let KTOffcanvas: any; // Related to Metronic
declare let KTMenu: any; // Related to Metronic
declare let KTToggle: any; // Related to Metronic
declare let KTUtil: any; // Related to Metronic
declare let KTHeader: any; // Related to Metronic
declare let KTScrolltop: any; // Related to Metronic
declare let StripeCheckout: any;

declare namespace abp {
    namespace ui {
        function setBusy(elm?: any, text?: any, optionsOrPromise?: any): void;
    }
}

/**
 * rtl-detect
 */

declare module 'rtl-detect';


/**
* Spreedly
* docs: https://docs.spreedly.com/basics/payment-method/
**/

declare var SpreedlyExpress: {
    init(...any): any;
    onInit(...any): void;
    setDisplayOptions(...any): void;
    setPaymentMethodParams(...any): void;
    openView(...any): any;
    onPaymentMethod(...any): void;
    onViewClose(...any): any;
    unload(...any): any;
};

/*
* Stripe
*/

declare var StripeCheckout: {
    configure(...any): any;
};


//jqvmap

interface JQuery {
    vectorMap(...any): any;
}

//seatCharts

interface JQuery {
    seatCharts(...any): any;
}

