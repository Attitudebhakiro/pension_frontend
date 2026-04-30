export const APP_DATE_FORMAT = {
  parse: {
    dateInput: 'yyyy-MM-DD', // this is how your date will be parsed from Input
  },
  display: {
    dateInput: "DD MMM YY", // this is how your date will get displayed on the Input
    monthYearLabel: 'MMMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY'
  }
};

export const APP_DATE_TIME_FORMAT = {
  parse: {
    dateInput: "yyyy-MM-DD[T]HH:mm:ss[Z]", // this is how your date will be parsed from Input
  },
  display: {
    dateInput: "DD MMM YY hh:mm a", // this is how your date will get displayed on the Input
    monthYearLabel: "MMM YYYY",
    dateA11yLabel: "LL",
    monthYearA11yLabel: "MMMM YYYY",
  },
}

export const APP_DATE_PICKER_FORMAT = {
  parse: {
    dateInput: 'yy-mm-dd'
  }
}