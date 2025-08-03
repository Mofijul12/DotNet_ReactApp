using ActivitiesServer.Model;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace ActivitiesServer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DailyActivitiesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<IdentityUser> _userManager;

        public DailyActivitiesController(ApplicationDbContext context, UserManager<IdentityUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var activities = await _context.DailyActivities.Where(x => x.UserId == userId).ToListAsync();
            return Ok(activities);
        }

        [HttpPost]
        public async Task<IActionResult> Create(DailyActivity model)
        {
            model.UserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            _context.DailyActivities.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, DailyActivity model)
        {
            var activity = await _context.DailyActivities.FindAsync(id);
            if (activity == null || activity.UserId != User.FindFirstValue(ClaimTypes.NameIdentifier))
                return NotFound();

            activity.Date = model.Date;
            activity.GetUpTime = model.GetUpTime;
            activity.SleepTime = model.SleepTime;
            activity.Expense = model.Expense;
            activity.BadWork = model.BadWork;
            activity.Salat = model.Salat;
            activity.Quran = model.Quran;
            activity.Ramadan = model.Ramadan;

            await _context.SaveChangesAsync();
            return Ok(activity);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var activity = await _context.DailyActivities.FindAsync(id);
            if (activity == null || activity.UserId != User.FindFirstValue(ClaimTypes.NameIdentifier))
                return NotFound();

            _context.DailyActivities.Remove(activity);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
