using Microsoft.AspNetCore.Mvc;

namespace book.Areas.AdminPanel.Controllers
{
    public class DashboardController : AdminBaseController
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
