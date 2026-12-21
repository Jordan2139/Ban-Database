const { logChannel } = require('../program/report-delivery');

module.exports = async function(client, con, interaction, data) {
    const embed = interaction.message.embeds[0];
    const buttons = new client.discord.MessageActionRow()
        .addComponents(new client.discord.MessageButton().setCustomId('acceptAppeal').setLabel('Accept').setStyle('SUCCESS'))
        .addComponents(new client.discord.MessageButton().setCustomId('denyAppeal').setLabel('Deny').setStyle('DANGER'))
        .addComponents(new client.discord.MessageButton().setCustomId('updateReviewing').setLabel('Start Reviewing').setStyle('SECONDARY'));

    try {
        const channel = await logChannel(client, 'appealLogs');
        if (!channel) throw new Error('The appeal log channel was not found. Check appealLogs in config.js and that the bot can see it.');
        await channel.send({ embeds: [embed], components: [buttons] });
    } catch (e) {
        console.error('[appeal] Could not post an appeal to the appeal log:', e.message);
        return interaction.update({ content: '**Your appeal was saved, but it could not be sent to staff right now.** Please press Confirm again in a minute.', embeds: [embed], components: interaction.message.components }).catch(e => {});
    }
    return interaction.update({ content: '**Appeal Received!**', embeds: [], components: [], ephemeral: true }).catch(e => {});
};
