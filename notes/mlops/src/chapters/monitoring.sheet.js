const mem={
 pillars:'Monitoring detects, observability explains, response acts.',
 tail:'The median shows the crowd, the 99th percentile the unlucky.',
 kinds:'A counter climbs, a gauge moves, a histogram sorts into drawers.',
 evidence:'Metrics say that, logs say what, traces say where.',
 alarm:'No action, no alarm.',
 silent:'Quick and green can still be wrong.',
 order:'Stop the damage first, find the cause second.',
 cases:'Watch for the missing success, not only for the failure.'};
module.exports={mem,
sheet:[['Measuring',[
 ['Three pillars','always','\\text{detect}\\to\\text{understand}\\to\\text{act}','pillars','car'],
 ['Percentile','latency','p_{99}:\\ \\text{99 of 100 are at least this fast}','tail','percentiles'],
 ['Many parts','one page, many services','P(\\text{one slow})=1-(1-p)^n','tail','fanout'],
 ['Kinds of metrics','Prometheus','\\text{counter},\\ \\text{gauge},\\ \\text{histogram}','kinds','types']]],
 ['Understanding',[
 ['Three kinds of evidence','a failure','\\text{metrics},\\ \\text{logs},\\ \\text{traces}','evidence','which'],
 ['Error share','alarm for the service','\\frac{\\text{rate of 5xx}}{\\text{rate of all}}','alarm','grafana'],
 ['Error budget','new version or repair?','(1-\\text{goal})\\times\\text{requests}','alarm','slo']]],
 ['Acting',[
 ['Models','service is healthy','\\text{inputs},\\ \\text{outputs},\\ \\text{truth}','silent','silent'],
 ['A failure','users are affected','\\text{go back}\\to\\text{examine}\\to\\text{report}','order','order']]]],
mistakes:['Judging latency by the average.','Averaging the percentiles of several servers.','Alarms for CPU although no user notices anything.','Measuring only the service and not the predictions.','Trusting that no message means no problem.','Searching for the cause while users wait, although a way back exists.'],
map:['Monitoring',[
 ['l','Three pillars','pillars',[['detect','car']]],
 ['l','Signals','signals',[['four areas','four'],['percentiles','percentiles'],['slow answers add up','fanout']]],
 ['l','Tools','tools',[['Prometheus','pull'],['kinds of numbers','types'],['Grafana','grafana']]],
 ['r','Evidence','three',[['logs, traces','which'],['one request','trace'],['OpenTelemetry','otel']]],
 ['r','Alarms','alerts',[['too many, too late','noise'],['error budget','slo'],['models','silent'],['a failure','order']]],
 ['r','Real cases','cases',[['Cloudflare','cloudflare'],['GitLab','gitlab'],['interview answers','asked']]]]]};
