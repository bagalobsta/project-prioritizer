#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const { ProjectPrioritizer } = require('../lib/prioritizer.js');

const prioritizer = new ProjectPrioritizer();

program
  .name('prioritizer')
  .version('1.0.0')
  .description('Score and rank project ideas');

program
  .command('score <name>')
  .option('-m, --market <n>', 'Market size (1-100)', '50')
  .option('-e, --effort <n>', 'Effort hours (1-100)', '50')
  .option('-r, --revenue <n>', 'Revenue potential (1-100)', '50')
  .option('-c, --competition <n>', 'Competition level (1-100)', '50')
  .option('-u, --urgency <n>', 'Urgency (1-100)', '50')
  .option('-s, --skill <n>', 'Skill gap (1-100)', '30')
  .action((name, options) => {
    const result = prioritizer.scoreProject(name, {
      marketSize: parseInt(options.market),
      effort: parseInt(options.effort),
      revenuePerUnit: parseInt(options.revenue),
      competition: parseInt(options.competition),
      urgency: parseInt(options.urgency),
      skillGap: parseInt(options.skill)
    });

    console.log(chalk.cyan(`\n📊 ${name}\n`));
    console.log(`Score: ${chalk.yellow(result.score)}/100`);
    console.log(`${result.recommendation}\n`);
  });

program
  .command('quick <name> [free|paid]')
  .option('-t, --time <time>', 'Build time (1h|2h|3h+)', '1h')
  .option('--moltbook', 'Is this on Moltbook audience?')
  .action((name, mode, options) => {
    const result = prioritizer.quickDecision(
      name,
      options.moltbook,
      mode || 'free',
      options.time
    );

    console.log(chalk.cyan(`\n🎯 Quick Decision: ${name}\n`));
    console.log(`Decision: ${result.decision}`);
    console.log(`Confidence: ${result.score}%\n`);
  });

program
  .command('rank [json]')
  .description('Rank multiple projects (JSON string of array)')
  .action((json) => {
    if (!json) {
      console.log(chalk.yellow('Example:'));
      console.log(`prioritizer rank '[{"name":"tool1","factors":{"marketSize":80,"effort":40}},{"name":"tool2","factors":{"marketSize":60}}]'`);
      return;
    }

    try {
      const projects = JSON.parse(json);
      const ranked = prioritizer.rankProjects(projects);
      
      console.log(chalk.cyan('\n📈 Ranked Projects\n'));
      ranked.forEach((p, i) => {
        console.log(`${i + 1}. ${chalk.yellow(p.name)} - ${p.score}/100`);
        console.log(`   ${p.recommendation}`);
      });
      console.log();
    } catch (err) {
      console.error(chalk.red(`Invalid JSON: ${err.message}`));
    }
  });

program.parse(process.argv);
