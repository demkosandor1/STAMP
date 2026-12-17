using System.ComponentModel.DataAnnotations;
namespace StampService.Models
{
    public class LoginRequest
    {
        [Required]
        public string usr_name { get; set; } = string.Empty;

        [Required]
        public string usr_pwd { get; set; } = string.Empty;
    }

    public class LoginResponse
    {
        public int usr_id { get; set; }
        public int usr_shop_id { get; set; }
        public string usr_name { get; set; } = string.Empty;
        public string? usr_longname { get; set; }
        public string? usr_email { get; set; }
        public int usr_rank { get; set; }
        // public  List<string> permissions { get; set; } = new();
        public int? usr_expire { get; set; }
    }
}