// Reports reach the report log channel from the website and from /report. Discord refuses a message whose embed field is over
// 1024 characters, so the text is cut to fit here, and a failed post is logged instead of being lost without a word.
const FIELD = 1024;
const fit = (text, max = FIELD) => { text = String(text == null ? '' : text).trim(); return text.length > max ? text.slice(0, max - 1) + '…' : text; };
const SNOWFLAKE = /^[0-9]{17,20}$/;

function reportEmbed(client, { reporter, user, reason, proof, id }) {
    const evidence = fit(String(proof || '').replaceAll(' ', ' \n'), FIELD) || 'None given';
    return new client.discord.MessageEmbed()
        .setColor(client.config.themeColor)
        .setTitle('Confirm Report')
        .setThumbnail(client.user.avatarURL({ dynamic: true }))
        .addFields(
            { name: '__Reporter Info__', value: `**User Tag:** ||${reporter.tag}||\n**User ID:** [\`${reporter.id}\`](https://discord.com/users/${reporter.id})`, inline: true },
            { name: '__Defendant Info__', value: `**User Tag:** ||${user.tag}||\n**User ID:** [\`${user.id}\`](https://discord.com/users/${user.id})`, inline: true },
            { name: 'Reason for Report', value: '```' + (fit(String(reason || '').replaceAll('```', "'''"), FIELD - 6) || ' ') + '```', inline: false },
            { name: 'Provided Evidence', value: evidence, inline: false }
        )
        .setFooter({ text: `Report ID: ${id}`, iconURL: client.user.avatarURL({ dynamic: true }) });
}

// The channel is fetched when it is not in the cache yet, for example right after the bot starts.
async function logChannel(client, key = 'reportLogs') {
    const id = client.config[key];
    return client.channels.cache.get(id) || await client.channels.fetch(id).catch(() => null);
}

async function deliverReport(client, channel, embed, buttons) {
    channel = channel || await logChannel(client);
    if (!channel) throw new Error('The report log channel was not found. Check reportLogs in config.js and that the bot can see it.');
    const match = /^Report ID: ([1-9][0-9]{0,9})$/.exec(embed.footer?.text || '');
    const id = match ? Number(match[1]) : null;
    if (!client.program || !id || id > 2147483647) return channel.send({ embeds: [embed], components: [buttons] });

    const verification = new client.discord.MessageActionRow().addComponents(
        new client.discord.MessageButton().setStyle('SECONDARY').setLabel('Verify customer').setCustomId('ptd:report:' + id)
    );
    const message = await channel.send({ embeds: [embed], components: [buttons, verification] });
    // Report delivery succeeds independently of optional verification storage.
    Promise.resolve().then(() => client.program.checks.linkReport(id)).catch(() => {
        console.error('[PTD Program] Could not enable verification for a submitted report.');
    });
    return message;
}

module.exports = deliverReport;
module.exports.reportEmbed = reportEmbed;
module.exports.logChannel = logChannel;
module.exports.fit = fit;
module.exports.SNOWFLAKE = SNOWFLAKE;
