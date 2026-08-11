const { App } = require('@slack/bolt');

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

// Handle the /create-ticket command
app.command('/create-ticket', async ({ ack, body, client }) => {
  ack();
  
  try {
    await client.views.open({
      trigger_id: body.trigger_id,
      view: {
        type: 'modal',
        callback_id: 'create_ticket_modal',
        title: { type: 'plain_text', text: 'Create Support Ticket' },
        submit: { type: 'plain_text', text: 'Submit' },
        close: { type: 'plain_text', text: 'Cancel' },
        blocks: [
          {
            type: 'section',
            block_id: 'priority_section',
            text: { type: 'mrkdwn', text: '*Priority*' },
          },
          {
            type: 'input',
            block_id: 'priority',
            label: { type: 'plain_text', text: 'Priority' },
            element: {
              type: 'static_select',
              action_id: 'priority_select',
              options: [
                { text: { type: 'plain_text', text: 'P1' }, value: 'P1' },
                { text: { type: 'plain_text', text: 'P2' }, value: 'P2' },
                { text: { type: 'plain_text', text: 'P3' }, value: 'P3' },
              ],
            },
          },
          {
            type: 'input',
            block_id: 'criticality',
            label: { type: 'plain_text', text: 'Criticality' },
            element: {
              type: 'static_select',
              action_id: 'criticality_select',
              options: [
                { text: { type: 'plain_text', text: 'Critical' }, value: 'Critical' },
                { text: { type: 'plain_text', text: 'High' }, value: 'High' },
                { text: { type: 'plain_text', text: 'Medium' }, value: 'Medium' },
                { text: { type: 'plain_text', text: 'Low' }, value: 'Low' },
              ],
            },
          },
          {
            type: 'input',
            block_id: 'customer_name',
            label: { type: 'plain_text', text: 'Customer Name' },
            element: {
              type: 'plain_text_input',
              action_id: 'customer_name_input',
              placeholder: { type: 'plain_text', text: 'Company or contact name' },
            },
          },
          {
            type: 'input',
            block_id: 'description',
            label: { type: 'plain_text', text: 'Description' },
            element: {
              type: 'plain_text_input',
              action_id: 'description_input',
              multiline: true,
              placeholder: { type: 'plain_text', text: '1-2 sentences explaining the issue' },
            },
          },
          {
            type: 'input',
            block_id: 'intercom_link',
            label: { type: 'plain_text', text: 'Intercom Link' },
            element: {
              type: 'plain_text_input',
              action_id: 'intercom_input',
              placeholder: { type: 'plain_text', text: 'Paste the Intercom link (if available)' },
            },
            optional: true,
          },
          {
            type: 'input',
            block_id: 'customer_record',
            label: { type: 'plain_text', text: 'Customer Record' },
            element: {
              type: 'plain_text_input',
              action_id: 'customer_record_input',
              placeholder: { type: 'plain_text', text: 'HubSpot link or PostHog/Datadog ID' },
            },
            optional: true,
          },
          {
            type: 'input',
            block_id: 'screenshots',
            label: { type: 'plain_text', text: 'Screenshots/Files' },
            element: {
              type: 'plain_text_input',
              action_id: 'screenshots_input',
              placeholder: { type: 'plain_text', text: 'Note: attach files in thread reply after posting' },
            },
            optional: true,
          },
        ],
      },
    });
  } catch (error) {
    console.error(error);
  }
});

// Handle form submission
app.view('create_ticket_modal', async ({ ack, body, view, client }) => {
  ack();

  const values = view.state.values;
  const priority = values.priority.priority_select.selected_option.value;
  const criticality = values.criticality.criticality_select.selected_option.value;
  const customerName = values.customer_name.customer_name_input.value;
  const description = values.description.description_input.value;
  const intercomLink = values.intercom_link.intercom_input.value || '(not provided)';
  const customerRecord = values.customer_record.customer_record_input.value || '(not provided)';
  const screenshots = values.screenshots.screenshots_input.value || '(attach in thread)';

  const ticketMessage = `[${priority} - ${criticality}] ${customerName}: ${description}\n\nIntercom: ${intercomLink}\nCustomer Record: ${customerRecord}\n\n_Screenshots/Files: ${screenshots}_`;

  try {
    await client.chat.postMessage({
      channel: 'C0XXXXXXXXXX', // Replace with #tech-support channel ID
      text: ticketMessage,
      mrkdwn: true,
    });
  } catch (error) {
    console.error(error);
  }
});

(async () => {
  await app.start(process.env.PORT || 3000);
  console.log('App is running!');
})();
