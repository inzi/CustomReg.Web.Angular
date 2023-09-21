import { trigger, state, animate, style, transition, keyframes } from '@angular/animations';

export function rightComponentAnimation() {
    return slideFromRight();
}
export function topComponentAnimation() {
    return slideFromUp();
}
export function leftComponentAnimation() {
    return slideFromLeft();
}

export function fadeInOutAnimation() {
    return fadeInOut();
}

export function fadeInOut() {
    return trigger('fadeInOut', [

        transition(':leave', [
            style({ opacity: 1 }),
            animate('290ms', style({ opacity: 0 }))
        ]),
        transition(':enter', [
            style({ opacity: 0 }),
            animate('290ms', style({ opacity: 1 }))
        ]),
        transition('* => *', [
            animate(300, keyframes([
                style({ opacity: 0, offset: 0 }),
                style({ opacity: 1, offset: 1.0 })
            ]))
        ]),
    ]);
}

export function slideFromLeft() {
    return trigger('leftComponentTransition', [
      state('in', style({transform: 'translateX(0)'})),
      transition('void => *', [
        style({transform: 'translateX(-100%)'}),
        animate(200)
      ]),
      transition('* => void', [
        animate(200, style({transform: 'translateX(100%)'}))
      ])
    ]);
}

export function slideFromRight() {
    return trigger('rightComponentTransition', [
        state('in', style({ transform: 'translateX(0)' })),
        transition('void => *', [
            style({ transform: 'translateX(100%)' }),
            animate(200)
        ]),
        transition('* => void', [
            animate(200, style({ transform: 'translateX(-100%)' }))
        ])
    ]);
}

export function slideFromBottom() {
    return trigger('bottommComponentTransition', [
        state('void', style({ 'padding-top': '20px', opacity: '0' })),
        state('*', style({ 'padding-top': '0px', opacity: '1' })),
        transition(':enter', [
            animate('0.33s ease-out', style({ opacity: '1', 'padding-top': '0px' }))
        ])
    ]);
}

export function slideFromUp() {
    return trigger('topComponentTransition', [
        state('void', style({ 'margin-top': '-10px', opacity: '0' })),
        state('*', style({ 'margin-top': '0px', opacity: '1' })),
        transition(':enter', [
            animate('0.2s ease-out', style({ opacity: '1', 'margin-top': '0px' }))
        ])
    ]);
}
