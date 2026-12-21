module.exports = async function(client, con, interaction, data) {
    const embed = interaction.message.embeds[0];
    const buttons = new client.discord.MessageActionRow()
        .addComponents(new client.discord.MessageButton().setCustomId('acceptReport').setLabel('Accept').setStyle('SUCCESS'))
        .addComponents(new client.discord.MessageButton().setCustomId('denyReport').setLabel('Deny').setStyle('DANGER'))
        .addComponents(new client.discord.MessageButton().setCustomId('updateReviewing').setLabel('Start Reviewing').setStyle('SECONDARY'));

    try {
        await require('../program/report-delivery')(client, null, embed, buttons);
    } catch (e) {
        console.error('[report] Could not post a report to the report log:', e.message);
        return interaction.update({ content: '**Your report was saved, but it could not be sent to staff right now.** Please press Confirm again in a minute.', embeds: [embed], components: interaction.message.components }).catch(e => {});
    }
    return interaction.update({ content: '**Report Receieved!**', embeds: [], components: [], ephemeral: true }).catch(e => {});
};
