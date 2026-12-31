import type { ActiveCardType } from '../types';

export function resolveSystemCommand(query: string): { card: ActiveCardType; text: string } {
  const q = query.toLowerCase();
  if (q.includes('branch') || q.includes('switch') || q.includes('location') || q.includes('warehouse')) {
    return {
      card: 'branch',
      text: '📍 Here is your **Operating Branch Selector**. Select your active branch below:',
    };
  }
  if (q.includes('font') || q.includes('theme') || q.includes('text') || q.includes('appearance') || q.includes('size')) {
    return {
      card: 'appearance',
      text: '🎨 Here are your **Display & Typography Settings**. Adjust chat text size and font style below:',
    };
  }
  if (q.includes('profile') || q.includes('bio') || q.includes('whoami') || q.includes('user')) {
    return {
      card: 'profile',
      text: '👤 Here is your **Enterprise User Profile & Bio** card:',
    };
  }
  if (q.includes('media') || q.includes('image') || q.includes('photo') || q.includes('cached')) {
    return {
      card: 'media',
      text: '🖼️ Here is your **Cached Media Explorer** (AppData / OPFS + SQLite index):',
    };
  }
  if (q.includes('version') || q.includes('update') || q.includes('build') || q.includes('ota') || q.includes('cache')) {
    return {
      card: 'version',
      text: 'ℹ️ Here is your **App Version & OTA Updates** monitor:',
    };
  }
  if (q.includes('database') || q.includes('db') || q.includes('sqlite') || q.includes('explorer') || q.includes('storage')) {
    return {
      card: 'database',
      text: '🗄️ Here is your **Local Database Explorer** (AppDB, TenantDB & UserDB):',
    };
  }
  if (q.includes('agent') || q.includes('bot') || q.includes('stock') || q.includes('purchase') || q.includes('support')) {
    return {
      card: 'agents',
      text: '✨ Here are your **Operational Assistants**. Toggle workspace agents below:',
    };
  }
  if (q.includes('logout') || q.includes('signout') || q.includes('exit')) {
    return {
      card: 'logout',
      text: '🚪 Are you sure you want to sign out of Samvad?',
    };
  }
  return {
    card: null,
    text: `✨ I received: "${query}".\n\nChoose an operational setting card above or type **branch**, **font**, **profile**, **database**, **agents**, or **update**.`,
  };
}
