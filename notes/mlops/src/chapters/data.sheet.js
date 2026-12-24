const mem={
 four:'Query it, ask it, listen to it, or open the file.',
 manual:'Machines break the form. People bend the meaning.',
 csv:'Comma inside? Quote it. Quote inside? Double it.',
 both:'Version the table you train on and the source it came from.',
 facts:'Facts are added. Dimensions are edited.',
 scd:'Close the old row, open a new one.',
 cdc:'Polling sees snapshots. The log sees every change.',
 oltp:'The shop writes rows. The analyst reads columns.',
 lake:'Lake for raw, warehouse for one truth, mart for one team.',
 raw:'Read raw data, never write to it.',
 cases:'Count the rows, compare the distribution, fix the types.'};
module.exports={mem,
sheet:[['Source and form',[
 ['Four sources','any new data','\\text{database},\\ \\text{API},\\ \\text{stream},\\ \\text{file}','four','types'],
 ['Machine or manual','how to watch it','\\text{machine: form}\\quad\\text{manual: meaning}','manual','manual'],
 ['CSV rules','reading and writing files','\\texttt{9,"Rao, K.",Delhi}','csv','csv'],
 ['Nested to flat','JSON or XML for a model','\\text{source version}\\to\\text{shred}\\to\\text{table version}','both','shred']]],
 ['Change',[
 ['Facts and dimensions','any database','\\text{facts}\\to\\text{append},\\ \\text{dimensions}\\to\\text{CRUD}','facts','kinds'],
 ['Type 2 history','dimensions used in training','\\text{valid from}\\le t<\\text{valid to}','scd','scd'],
 ['Change data capture','rows that are overwritten','\\text{database log}\\to\\text{ordered events}','cdc','cdc']]],
 ['Storage',[
 ['Transactions or analysis','choosing a system','\\text{OLTP: rows, now}\\quad\\text{OLAP: columns, history}','oltp','oltp'],
 ['Lake to mart','organising company data','\\text{lake}\\to\\text{warehouse}\\to\\text{mart}','lake','lake'],
 ['Raw data','permissions of ML jobs','\\text{raw: read only}','raw','readonly'],
 ['Checks on every file','before training','\\text{rows},\\ \\text{schema},\\ \\text{ranges},\\ \\text{distribution}','cases','cases']]]],
mistakes:['Joining old events with today\'s version of a dimension.','Polling a table that overwrites its rows and believing you have its history.','Letting a tool guess column types.','Giving training jobs write access to raw data.','Running training queries on the database that serves customers.'],
map:['Data',[
 ['l','Sources','sources',[['four kinds','types'],['form or meaning','manual']]],
 ['l','Formats','formats',[['CSV rules','csv'],['shred and flatten','shred']]],
 ['l','Change','facts',[['facts are appended','kinds'],['type 2 keeps history','scd']]],
 ['r','Getting it out','getting',[['polling loses values','poll'],['read the change log','cdc'],['ETL pipelines','etl']]],
 ['r','Storage','storage',[['OLTP and OLAP','oltp'],['lake, warehouse, mart','lake'],['raw stays read-only','readonly']]],
 ['r','Real cases','cases',[['lost Covid cases','phe'],['wrong credit scores','equifax'],['interview answers','asked']]]]]};
