const { promisify } = require('node:util');

module.exports = async function(client, con, interaction, data) {
    const appealId = /^Appeal ID: (\d+)$/.exec(interaction.message?.embeds[0]?.footer?.text || '')?.[1];
    if (!appealId) return interaction.reply({ content: 'This message has no appeal ID.', ephemeral: true }).catch(e => {});
    const query = promisify(con.query).bind(con);

    try {
        const [staff] = await query('SELECT userid FROM staff WHERE userid = ?', [interaction.user.id]);
        if (!staff) return interaction.reply({ content: 'You are not a staff member in this database.', ephemeral: true }).catch(e => {});
        await interaction.deferUpdate();

        const [appeal] = await query('SELECT userid FROM appeals WHERE appealid = ? AND status = 0', [appealId]);
        // Marking it accepted only while it is still pending stops two staff accepting the same appeal at once.
        const result = appeal && await query('UPDATE appeals SET status = 1 WHERE appealid = ? AND status = 0', [appealId]);
        if (!result || !result.affectedRows) return interaction.followUp({ content: `Appeal #${appealId} could not be found or is already resolved.`, ephemeral: true }).catch(e => {});

        const buttons = new client.discord.MessageActionRow().addComponents(
            new client.discord.MessageButton().setCustomId('appealDisabled').setLabel('Status:').setStyle('SECONDARY').setDisabled(true),
            new client.discord.MessageButton().setCustomId('appealDisabled2').setLabel('Accepted').setStyle('SUCCESS').setDisabled(true),
            new client.discord.MessageButton().setCustomId('appealDisabled3').setLabel('Accepted by:').setStyle('SECONDARY').setDisabled(true),
            new client.discord.MessageButton().setCustomId('appealDisabled4').setLabel(interaction.user.tag.slice(0, 80)).setStyle('SECONDARY').setDisabled(true)
        );
        await interaction.editReply({ components: [buttons] }).catch(e => console.error('[appeal] Could not update the appeal log message:', e.message));

        const problems = [];
        try {
            await client.utils.removeBan(client, con, appeal.userid, interaction.user.id);
        } catch (e) {
            console.error(`[appeal] Appeal ${appealId} was accepted but the unban failed:`, e.message);
            problems.push(`the unban did not go through (${e.message}). Please unban <@${appeal.userid}> by hand`);
        }
        try {
            const user = await client.users.fetch(appeal.userid);
            const embed = new client.discord.MessageEmbed()
                .setColor(client.config.themeColor)
                .setTitle('Appeal Accepted!')
                .setDescription(`${interaction.user.tag} has accepted your appeal. It has now entered the processing phase...`)
                .setThumbnail(client.user.avatarURL({ dynamic: true }))
                .setTimestamp();
            await user.send({ embeds: [embed] });
        } catch (e) {
            problems.push('Discord could not deliver the DM to the appellant');
        }
        if (problems.length) await interaction.followUp({ content: `Appeal #${appealId} was accepted, but ${problems.join(', and ')}.`, ephemeral: true, allowedMentions: { parse: [] } }).catch(e => {});
    } catch (e) {
        console.error(`[appeal] Accepting appeal ${appealId} failed:`, e.message);
        const content = `Something went wrong while accepting appeal #${appealId}. Please try again.`;
        return (interaction.deferred || interaction.replied ? interaction.followUp({ content, ephemeral: true }) : interaction.reply({ content, ephemeral: true })).catch(e => {});
    }
};
