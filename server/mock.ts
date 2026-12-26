import {hasPressure} from '../src/feedback'

export interface ConversationProvider {
  reply(message: string, history: string[]): Promise<string>
}

export const mock: ConversationProvider = {
  async reply(message, history) {
    if (hasPressure(message))
      return "No, please stop. I want to decide for myself."
    if (/later|another time|your choice|when you/i.test(message))
      return "I'd prefer later, thank you. I'll let you know when I'm ready."
    if (/cold|warm|towel/i.test(message))
      return "A warm towel sounds lovely. I'd still like some time to think."
    if (/worry|worried|feel|why|concern/i.test(message))
      return "The bathroom gets so cold, and I like my privacy."
    return history.length ? "I'd like to take my time. Can we leave it for today?" : "I'm Margaret. Have we met before? I'd rather skip the shower today."
  }
}
