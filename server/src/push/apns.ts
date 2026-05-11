// VoIP push to iOS via APNs HTTP/2 using token-based auth (.p8 key + JWT).
import apn from 'apn';

let provider: apn.Provider | null = null;

function getProvider(): apn.Provider {
  if (provider) return provider;
  provider = new apn.Provider({
    token: {
      key: process.env.APNS_KEY_PATH ?? './AuthKey.p8',
      keyId: process.env.APNS_KEY_ID ?? '',
      teamId: process.env.APNS_TEAM_ID ?? '',
    },
    production: process.env.APNS_PRODUCTION === 'true',
  });
  return provider;
}

export async function sendVoipPush(opts: {
  voipToken: string;
  uuid: string;
  peer: string;
  hasVideo?: boolean;
}): Promise<void> {
  const note = new apn.Notification();
  note.topic = `${process.env.APNS_BUNDLE_ID}.voip`;
  note.pushType = 'voip' as any;
  note.priority = 10;
  note.expiry = Math.floor(Date.now() / 1000) + 60;
  note.payload = {
    uuid: opts.uuid,
    peer: opts.peer,
    hasVideo: opts.hasVideo ?? false,
  };

  const result = await getProvider().send(note, opts.voipToken);
  if (result.failed.length > 0) {
    console.error('apns voip push failed', result.failed);
    throw new Error('apns push failed');
  }
}
