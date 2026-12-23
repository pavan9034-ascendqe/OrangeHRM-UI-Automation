import { TOAST, VALIDATION } from '../../src/constants/messages';
import { buildSkill, uniqueSkillName } from '../../src/data/admin';
import { expect, test } from '../../src/fixtures';
import { QUALIFICATIONS_MENU, SKILL_FORM_FIELDS } from '../../src/pages/admin/SkillsPage';

test.describe('Admin', () => {
  test('ORG-UI-009 Skills: Verify skill creation with mandatory field validation in Admin @regression', async ({
    skills,
    testData,
  }) => {
    const skill = buildSkill({ name: uniqueSkillName('AQE Playwright Automation') });
    const row = () => skills.row(skill.name);

    await testData.cleanup(async () => {
      await skills.menu.open('Admin');
      await skills.openFromAdmin();
      if (await row().count()) await skills.deleteRow(skill.name);
    });

    await test.step('1. Click "Admin" in the left menu, then open "Qualifications" in the top bar.', async () => {
      await skills.menu.open('Admin');
      expect(await skills.topBar.openMenu('Qualifications')).toEqual(QUALIFICATIONS_MENU);
    });

    await test.step('2. Click "Skills".', async () => {
      await skills.openFromAdmin();
      await skills.expectList();
    });

    await test.step('3. Click "Add".', async () => {
      await skills.click('Add');
      await skills.expectAddForm();
      await expect(skills.heading('Add Skill')).toBeVisible();
      await skills.expectFieldLabels(SKILL_FORM_FIELDS);
      await expect(skills.button('Cancel')).toBeVisible();
      await expect(skills.button('Save')).toBeVisible();
    });

    await test.step('4. Click "Save" with the form empty.', async () => {
      await skills.form.save();
      await skills.form.expectError('Name', VALIDATION.required);
      await expect(skills.heading('Add Skill')).toBeVisible();
      await expect(row()).toHaveCount(0);
    });

    await test.step('5. Enter the skill and click "Save".', async () => {
      await skills.form.fillAll({
        Name: skill.name,
        Description: skill.description,
      });
      await skills.saveAndReturn(TOAST.saved);
      await expect(row()).toHaveCount(1);
      await expect(row()).toContainText(skill.name);
    });
  });
});
