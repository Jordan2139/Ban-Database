exports.run = async function(client, con, interaction, data) {
    // The modal has to open within three seconds, so a slow or failed lookup is answered instead of left hanging.
    con.query('SELECT banid FROM bannedusers WHERE userid = ? AND active = true LIMIT 1', [interaction.user.id], async (err, row) => {
        if (err) {
            console.error('[appeal] /appeal could not check the ban:', err.message);
            return interaction.reply({ content: 'Something went wrong. Please try again in a minute.', ephemeral: true }).catch(e => {});
        }
        if (!row[0]) return interaction.reply({ content: 'Only banned users can run this command.', ephemeral: true }).catch(e => {});

        const reason = new client.discord.TextInputComponent()
            .setCustomId('reason')
            .setLabel('Why do you believe you should be unbanned?')
            .setStyle('PARAGRAPH')
            .setMaxLength(1000)
            .setRequired(true);
        const modal = new client.discord.Modal()
            .setCustomId('appealModal')
            .setTitle('Appeal A Ban')
            .addComponents(new client.discord.MessageActionRow().addComponents(reason));
        await interaction.showModal(modal).catch(e => console.error('[appeal] Could not open the appeal form:', e.message));
    });
};

exports.info = {
    name: 'appeal',
    description: 'Appeal a ban in the database.'
}
