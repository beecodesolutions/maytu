// Loaded only in the disposable API process for the weekend video.
const { readFileSync } = require('node:fs')
const clockFile = process.env.TOUR_CLOCK_FILE
if (!clockFile) throw new Error('Falta el reloj del entorno de demostración.')

const NativeDate = Date
let offset = 0
function sync() {
  const scenarioTime = NativeDate.parse(readFileSync(clockFile, 'utf8').trim())
  if (Number.isFinite(scenarioTime)) offset = scenarioTime - NativeDate.now()
}
sync()
setInterval(sync, 150).unref()

global.Date = new Proxy(NativeDate, {
  construct(target, args, constructor) {
    return Reflect.construct(
      target,
      args.length ? args : [NativeDate.now() + offset],
      constructor,
    )
  },
  apply() {
    return new NativeDate(NativeDate.now() + offset).toString()
  },
  get(target, property, receiver) {
    return property === 'now'
      ? () => NativeDate.now() + offset
      : Reflect.get(target, property, receiver)
  },
})
