const { GarminConnect } = require('garmin-connect');
require('dotenv').config();

async function inspectGC() {
    const GC = new GarminConnect({ username: 'a', password: 'b' });
    let obj = GC;
    let props = [];
    do {
        props = props.concat(Object.getOwnPropertyNames(obj));
    } while (obj = Object.getPrototypeOf(obj));

    const methods = props.sort().filter((e, i, a) => (e !== a[i - 1]) && typeof GC[e] === 'function');
    // Filter out standard object methods
    const cleanup = methods.filter(m => !['constructor', '__defineGetter__', '__defineSetter__', 'hasOwnProperty', 'isPrototypeOf', 'propertyIsEnumerable', 'toString', 'valueOf', 'toLocaleString'].includes(m));

    console.log(cleanup);
}

inspectGC();
