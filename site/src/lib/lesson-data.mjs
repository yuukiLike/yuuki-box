// 构建时运行与命令行相同的离线实验。浏览器只接收图表与文字。
import {
  contextRow, createCorpus, createExamples, createModel, encode, loss, softmax, trainModel,
} from '../../../docs/ai-from-scaling/labs/tiny-model.mjs';
import { runHarness, scriptedModel } from '../../../docs/ai-from-scaling/labs/harness.mjs';

export const candidates = ['鱼', '虫', '肉'];

export function trainCharacterModel(context) {
  const corpus = createCorpus();
  const model = createModel(corpus.train, context);
  const train = createExamples(model, corpus.train);
  const validation = createExamples(model, corpus.validation);
  const history = [];
  const cat = contextRow(model, encode(model, '小猫吃'));
  const fish = model.vocabulary.indexOf('鱼');
  trainModel(model, train, 120, (epoch) => {
    history.push({
      epoch, train: loss(model, train), validation: loss(model, validation),
      fish: softmax(model.weights[cat])[fish],
    });
  });
  const predictions = ['小猫吃', '小鸟吃', '小狗吃'].map((prompt) => {
    const row = contextRow(model, encode(model, prompt));
    const probabilities = softmax(model.weights[row]);
    return { prompt, probabilities: candidates.map((token) => probabilities[model.vocabulary.indexOf(token)]) };
  });
  return { context, history, predictions, parameters: model.weights.length * model.vocabulary.length };
}

export async function toolTrace(scenario) {
  const { events, status } = await runHarness({ complete: scriptedModel(scenario) });
  const calls = events.filter((event) => event.type === 'tool.result');
  return { status, calls, rounds: events.filter((event) => event.type === 'model.request').length };
}
