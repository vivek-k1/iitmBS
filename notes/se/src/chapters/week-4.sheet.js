const mem={
 cocomo:'[[Small and clear: organic. Mixed: semi-detached. Hardware: embedded. ~~ Chhota aur saaf: organic. Mila-jula: semi-detached. Hardware: embedded.]]',
 cpm:'[[The longest chain is the shortest time. ~~ Sabse lambi chain hi sabse kam waqt hai.]]',
 scrum:'[[Owner: what. Team: how. Master: no obstacles. ~~ Owner: kya. Team: kaise. Master: rukaavat nahi.]]'};
module.exports={mem,sheet:[['Plan',[
 ['COCOMO','[[size is known ~~ size pata ho]]','a\\,(KLOC)^b\\times EAF','cocomo','cocomo'],
 ['Critical path','[[tasks depend on each other ~~ tasks ek doosre par nirbhar]]','\\text{slack}=LS-ES','cpm','cpm'],
 ['Risk exposure','[[compare risks ~~ risks ki tulna]]','P\\times L','[[How likely, times how bad. ~~ Kitna mumkin, guna kitna bura.]]','risk']]],
 ['Scrum',[
 ['Roles','[[agile team ~~ agile team]]','\\text{owner, master, team}','scrum','scrum'],
 ['Velocity','[[how many sprints? ~~ kitne sprints?]]','\\lceil\\text{backlog}/\\text{velocity}\\rceil','[[Average of finished points, then round up. ~~ Poore points ka average, phir upar round.]]','velocity']]]],
mistakes:['[[Putting lines into COCOMO instead of thousand lines. ~~ COCOMO mein hazaar lines ki jagah lines daalna.]]','[[Adding all tasks although some run side by side. ~~ Saare tasks jod dena jabki kuch saath chalte hain.]]','[[Counting stories that are not finished in the velocity. ~~ Adhoori stories ko velocity mein ginna.]]']};
