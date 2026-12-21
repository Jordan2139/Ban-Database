const { fit } = require('../program/report-delivery');

module.exports = async function(client, con, interaction, data) {
    // Answer Discord first. Every path below ends with editReply, so the reply never stays on "thinking".
    await interaction.deferReply({ ephemeral: true }).catch(e => {});
    const answer = content => interaction.editReply({ content, embeds: [], components: [] }).catch(e => { console.error('[appeal] Could not answer /appeal:', e.message); });
    try {
        const appealer = interaction.user;
        const reason = interaction.fields.getTextInputValue('reason').replaceAll('\r\n', '\n').trim();
        if (!reason) return answer('Please enter a reason for your appeal.');

        const row = await new Promise((ok, fail) => con.query('INSERT INTO appeals (status, userid, reason) VALUES (0, ?, ?)', [appealer.id, reason], (err, r) => (err ? fail(err) : ok(r))));
        const embed = new client.discord.MessageEmbed()
            .setColor(client.config.themeColor)
            .setTitle('Confirm Appeal')
            .setThumbnail(client.user.avatarURL({ dynamic: true }))
            .addFields(
                { name: '__Defendant Info__', value: `**User Tag:** ||${appealer.tag}||\n**User ID:** [\`${appealer.id}\`](https://discord.com/users/${appealer.id})`, inline: true },
                { name: 'Reason For Appeal', value: '```' + fit(reason.replaceAll('```', "'''"), 1018) + '```', inline: false }
            )
            .setFooter({ text: `Appeal ID: ${row.insertId}`, iconURL: client.user.avatarURL({ dynamic: true }) });
        const buttons = new client.discord.MessageActionRow()
            .addComponents(new client.discord.MessageButton().setCustomId('appealConfirm').setLabel('Confirm').setStyle('SUCCESS'))
            .addComponents(new client.discord.MessageButton().setCustomId('appealDeny').setLabel('Deny').setStyle('DANGER'));
        await interaction.editReply({ content: 'Does this all look right?', embeds: [embed], components: [buttons] });
    } catch (e) {
        console.error('[appeal] /appeal failed:', e.message);
        return answer('Something went wrong while saving your appeal. Please try again in a minute.');
    }
};
