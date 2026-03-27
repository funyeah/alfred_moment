require('moment-timezone')
const moment = require('moment')
const _ = require('lodash/fp')

moment.relativeTimeThreshold('d', 365)
moment.relativeTimeThreshold('M', 24)

const args = process.argv.slice(2)

const argGroups = args.map(arg => _.isNaN(_.toNumber(arg)) ? arg : _.toNumber(arg))
                      .reduce((argGroups, arg) => {
                        // 识别参数中的 moment 方法并将参数和方法分组
                        if (_.keys(moment.prototype).includes(arg)) {
                            argGroups.push([arg])
                        } else {
                            _.last(argGroups).push(arg)
                        }

                        return argGroups
                      }, [[null]])

// 默认以[秒]为单位
if (_.isNumber(argGroups[0][1])) argGroups[0][1] = argGroups[0][1] * 1000

// 连续调用 moment 方法
const res = _.tail(argGroups).reduce((m, [fn, ...args]) => m[fn](...args), moment(..._.head(argGroups).slice(1)))

if (moment.isMoment(res)) {
    
    // results
    const results = res.isValid() ? [
      {
        title: res.format('YYYY-MM-DD'),
        subtitle: `${res.format('YYYY-MM-DD HH:mm:ss.SSS')} (${moment().to(res)}, week ${res.isoWeek()} day ${res.isoWeekday()}) [ ⌘C / ⌘L ]`,
        arg: res.format('YYYY-MM-DD'),
        text: { 
          copy: res.format('YYYY-MM-DD HH:mm:ss.SSS'),
          largetype: res.format('YYYY-MM-DD hh:mm:ss a'),
        }
      },
      {
        title: res.format('YYYYMMDD'),
        subtitle: res.format('YYYYMMDD'),
        arg: res.format('YYYYMMDD')
      },
      { 
        title: res.valueOf(),
        subtitle: "Timestamp AS ms",
        arg: res.valueOf(),
      },
      {
        title: res.unix(),
        subtitle: "Timestamp AS s",
        arg: res.unix(),
      }
    ] : [
      {
        title: 'invalid date',
        valid: false,
      }]
    
    // tips
    const lastArg = _.last(args)
    const tips = _.isString(lastArg) ? _.keys(moment.prototype)
                                        .filter(fn => new RegExp(lastArg, 'i').test(fn) && lastArg !== fn)
                                        .map(fn => ({
                                                 title: fn,
                                                 subtitle: fn,
                                                 autocomplete: _.initial(args).join(' ') + ' ' + fn,
                                                 valid: false,
                                             }))
                                     : []

    console.log(JSON.stringify({ items: [...results, ...tips] }))
} else {
    console.log(JSON.stringify({ items: [{ title: res, arg: res}] }))
}
