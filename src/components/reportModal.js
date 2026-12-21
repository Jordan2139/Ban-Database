const { reportEmbed, SNOWFLAKE } = require('../program/report-delivery');

module.exports = async function(client, con, interaction, data) {
    // Answer Discord first: it waits only three seconds. Every path below ends with editReply, so the reply never stays on "thinking".
    await interaction.deferReply({ ephemeral: true }).catch(e => {});
    const answer = content => interaction.editReply({ content, embeds: [], components: [] }).catch(e => { console.error('[report] Could not answer /report:', e.message); });
    try {
        const reporter = interaction.user;
        const userid = interaction.fields.getTextInputValue('userid').replace(/[^0-9]/g, '');
        const reason = interaction.fields.getTextInputValue('reason').trim();
        const proof = interaction.fields.getTextInputValue('proof').trim();

        if (!SNOWFLAKE.test(userid)) return answer('That is not a Discord user ID. It looks like `123456789876543210`: only numbers, no spaces or colons. __If you are reporting multiple people, make one report for each.__');
        const user = await client.users.fetch(userid).catch(() => null);
        if (!user) return answer('The user you reported could not be found. Check the ID and try again.');

        const row = await new Promise((ok, fail) => con.query('INSERT INTO reports (status, userid, reason, proof, reportedby) VALUES (0, ?, ?, ?, ?)', [userid, reason, proof, reporter.id], (err, r) => (err ? fail(err) : ok(r))));
        const buttons = new client.discord.MessageActionRow()
            .addComponents(new client.discord.MessageButton().setCustomId('reportConfirm').setLabel('Confirm').setStyle('SUCCESS'))
            .addComponents(new client.discord.MessageButton().setCustomId('reportDeny').setLabel('Deny').setStyle('DANGER'));
        await interaction.editReply({ content: 'Does this all look right?', embeds: [reportEmbed(client, { reporter, user, reason, proof, id: row.insertId })], components: [buttons] });
    } catch (e) {
        console.error('[report] /report failed:', e.message);
        return answer('Something went wrong while saving your report. Please try again in a minute.');
    }
};
