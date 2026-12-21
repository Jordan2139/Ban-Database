async function checkAuth(req, res, next) {
    if(req.isAuthenticated()){
        next();
    } else{
        res.redirect("/auth/discord");
    }
};

async function post(client, embed, buttons, type) {
    if(type == 'report') {
        await require('../program/report-delivery')(client, null, embed, buttons);
    } else {
        const channel = await require('../program/report-delivery').logChannel(client, 'appealLogs');
        if (!channel) throw new Error('The appeal log channel was not found. Check appealLogs in config.js.');
        await channel.send({ embeds: [embed], components: [buttons] });
    };
} 

module.exports = {
    checkAuth: checkAuth,
    post: post
};