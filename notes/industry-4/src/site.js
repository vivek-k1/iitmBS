// Everything that belongs to one site. key: short prefix for what the browser remembers (theme, progress), different for every site.
module.exports={
 name:'Industry 4.0',key:'i4',
 desc:'Interactive notes on Industry 4.0: factories, locations, suppliers, stock, forecasting, maintenance, routes and prices, with demos, real cases and interview questions.',
 intro:'Learn how factories and supply chains decide with data. Change the numbers, make a guess before each demo, and answer questions as you read.',
 links:[['Chapters','#chapters'],['Problems','#problems']],
 play:null,
 /* text and place; the causes to choose from stand in src/game.js in the same order */
 problems:[
 ['A faster machine was bought, but no more pieces leave the line.','balance:slowest'],
 ['Ten machines run 97 % of the time each, and the line stands still a quarter of the day.','layout:chain'],
 ['A supplier is 15 % cheaper, and in the end nothing is saved.','sourcing:hidden'],
 ['A rule about suppliers is right in 95 of 100 cases, and it is worthless.','apriori:lift'],
 ['The shop is never sold out, and it earns too little.','newsvendor:critical'],
 ['Customers buy evenly, but the factory sees wild swings.','network:bullwhip'],
 ['The forecast is too low, month after month.','smoothing:lag'],
 ['The model reports a failure risk of 30 %. The boss says: come back when it is above 50.','maintenance:limit'],
 ['Freight by ship is cheap, and the goods still cost too much.','transport:total'],
 ['The calculated route is the shortest, and good drivers ignore it.','routes:amazon'],
 ['The plane is full, but the best-paying passengers were sent away.','revenue:littlewood'],
 ['The camera is right for 98 % of the parts, and its box is full of good ones.','factory-ai:camera']]};
